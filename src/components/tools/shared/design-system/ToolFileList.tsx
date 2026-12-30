"use client";

import * as React from "react";
import { ArrowDown, ArrowDownAZ, ArrowUp, Trash2, X } from "lucide-react";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { Button } from "@/components/ui/button";
import { isOpenedCopy } from "@/lib/pdf/unlock";
import { cn } from "@/lib/utils";
import { filePath, sortFilesByName } from "./folder-files";
import { moveItem } from "./reorder";

interface ToolFileListProps {
	files: File[];
	onChange: (files: File[]) => void;
	/** The order of the files changes the result: show a numbered list that can be rearranged. */
	ordered?: boolean;
	disabled?: boolean;
}

const COLLAPSED_COUNT = 16;

function formatBytes(size: number): string {
	if (size < 1024) return `${size} B`;
	if (size < 1048576) return `${(size / 1024).toFixed(1)} KB`;
	return `${(size / 1048576).toFixed(2)} MB`;
}

const fileIds = new WeakMap<File, number>();
let nextFileId = 0;

/** Keys that follow a file when it moves, also when the same file was added twice. */
function keysOf(files: readonly File[]): string[] {
	const seen = new Map<File, number>();
	return files.map((file) => {
		if (!fileIds.has(file)) fileIds.set(file, nextFileId++);
		const copy = seen.get(file) ?? 0;
		seen.set(file, copy + 1);
		return `${fileIds.get(file)}-${copy}`;
	});
}

type Direction = "up" | "down";

/**
 * The files a visitor has chosen, each with a remove button. With `ordered`
 * it is a numbered list: move a file with its up and down buttons (mouse,
 * touch or keyboard), by dragging it, or sort all of them by name.
 */
export function ToolFileList({ files, onChange, ordered = false, disabled = false }: ToolFileListProps) {
	const [showAll, setShowAll] = React.useState(false);
	const [announcement, setAnnouncement] = React.useState("");
	const [dragFrom, setDragFrom] = React.useState<number | null>(null);
	const [dropAt, setDropAt] = React.useState<number | null>(null);
	const listRef = React.useRef<HTMLElement | null>(null);
	const clearRef = React.useRef<HTMLButtonElement>(null);
	const focusNext = React.useRef<{ index: number; action: Direction | "remove" } | null>(null);
	const setListRef = (element: HTMLElement | null) => {
		listRef.current = element;
	};
	const keys = keysOf(files);

	// Moving or removing a row takes the focused button with it, so put focus back where the visitor is working.
	React.useEffect(() => {
		const target = focusNext.current;
		if (!target) return;
		focusNext.current = null;
		const enabled = ':not([disabled]):not([aria-disabled="true"])';
		const row = listRef.current?.querySelector(`[data-file-row="${target.index}"]`);
		const opposite: Direction = target.action === "up" ? "down" : "up";
		const button =
			row?.querySelector<HTMLButtonElement>(`[data-file-action="${target.action}"]${enabled}`) ??
			row?.querySelector<HTMLButtonElement>(`[data-file-action="${opposite}"]${enabled}`) ??
			clearRef.current;
		button?.focus();
	}, [files]);

	if (files.length === 0) return null;

	const move = (from: number, to: number, action?: Direction) => {
		if (to === from || to < 0 || to >= files.length) return;
		if (action) focusNext.current = { index: to, action };
		setAnnouncement(`${files[from].name} moved to position ${to + 1} of ${files.length}`);
		onChange(moveItem(files, from, to));
	};
	const remove = (index: number) => {
		if (files.length > 1) focusNext.current = { index: Math.min(index, files.length - 2), action: "remove" };
		setAnnouncement(`${files[index].name} removed`);
		onChange(files.filter((_, i) => i !== index));
	};
	const total = formatBytes(files.reduce((sum, file) => sum + file.size, 0));
	const shown = ordered || showAll ? files : files.slice(0, COLLAPSED_COUNT);

	return (
		<div className="space-y-2">
			{/* One file has its size and its remove button in its own row. */}
			<div className={cn("flex flex-wrap items-center justify-between gap-2 text-xs text-(--color-text-secondary)", files.length === 1 && "hidden")}>
				<span>
					{files.length} files selected ({total})
				</span>
				<span className="flex flex-wrap items-center gap-1">
					{ordered && files.length > 1 ? (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							disabled={disabled}
							onClick={() => {
								setAnnouncement("Files sorted by name");
								onChange(sortFilesByName(files));
							}}
						>
							<ArrowDownAZ aria-hidden="true" className="h-3.5 w-3.5" />
							Sort by name
						</Button>
					) : null}
					<Button ref={clearRef} type="button" variant="ghost" size="sm" disabled={disabled} onClick={() => onChange([])}>
						<Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
						Clear files
					</Button>
				</span>
			</div>

			{ordered && files.length > 1 ? (
				<ol ref={setListRef} aria-label="Files in order" className="max-h-96 space-y-1.5 overflow-y-auto">
					{shown.map((file, index) => (
						<li
							key={keys[index]}
							data-file-row={index}
							draggable={!disabled}
							onDragStart={(event) => {
								event.dataTransfer.effectAllowed = "move";
								event.dataTransfer.setData("text/plain", file.name);
								setDragFrom(index);
							}}
							onDragOver={(event) => {
								if (dragFrom === null) return;
								event.preventDefault();
								setDropAt(index);
							}}
							onDrop={(event) => {
								if (dragFrom === null) return;
								event.preventDefault();
								move(dragFrom, index);
								setDragFrom(null);
								setDropAt(null);
							}}
							onDragEnd={() => {
								setDragFrom(null);
								setDropAt(null);
							}}
							className={cn(
								"flex items-center gap-2 rounded-(--radius-element) border border-(--color-border) bg-(--color-background-muted) py-1 pr-1 pl-3 text-sm text-(--color-text-primary)",
								!disabled && "cursor-grab",
								dragFrom === index && "opacity-50",
								dropAt === index && dragFrom !== null && dragFrom !== index && "border-(--color-accent)",
							)}
						>
							<span className="w-6 shrink-0 text-xs tabular-nums text-(--color-text-secondary)">{index + 1}.</span>
							<span className="min-w-0 flex-1 truncate" title={filePath(file)}>
								{filePath(file)}
							</span>
							<span className="hidden shrink-0 text-xs text-(--color-text-secondary) sm:inline">{formatBytes(file.size)}</span>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								data-file-action="up"
								aria-label={`Move ${file.name} up`}
								disabled={disabled || index === 0}
								onClick={() => move(index, index - 1, "up")}
							>
								<ArrowUp aria-hidden="true" className="h-4 w-4" />
							</Button>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								data-file-action="down"
								aria-label={`Move ${file.name} down`}
								disabled={disabled || index === files.length - 1}
								onClick={() => move(index, index + 1, "down")}
							>
								<ArrowDown aria-hidden="true" className="h-4 w-4" />
							</Button>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								data-file-action="remove"
								aria-label={`Remove ${file.name}`}
								disabled={disabled}
								onClick={() => remove(index)}
							>
								<X aria-hidden="true" className="h-4 w-4" />
							</Button>
						</li>
					))}
				</ol>
			) : (
				<ul ref={setListRef} aria-label="Selected files" className="flex flex-wrap gap-2">
					{shown.map((file, index) => (
						<li
							key={keys[index]}
							data-file-row={index}
							className="inline-flex max-w-full items-center gap-1.5 rounded-(--radius-full) border border-(--color-border) bg-(--color-background-muted) py-1 pr-1.5 pl-3 text-xs text-(--color-text-primary)"
						>
							<span className={cn("truncate", files.length === 1 ? "max-w-64 sm:max-w-md" : "max-w-44")} title={filePath(file)}>
								{filePath(file)}
							</span>
							<span className="shrink-0 text-(--color-text-secondary)">{formatBytes(file.size)}</span>
							<button
								type="button"
								data-file-action="remove"
								aria-label={`Remove ${file.name}`}
								disabled={disabled}
								onClick={() => remove(index)}
								className="grid size-6 shrink-0 place-items-center rounded-(--radius-full) text-(--color-text-secondary) hover:text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent) disabled:opacity-50"
							>
								<X aria-hidden="true" className="h-3.5 w-3.5" />
							</button>
						</li>
					))}
					{files.length > COLLAPSED_COUNT ? (
						<li>
							<Button type="button" variant="ghost" size="sm" onClick={() => setShowAll((current) => !current)}>
								{showAll ? "Show fewer" : `Show ${files.length - COLLAPSED_COUNT} more`}
							</Button>
						</li>
					) : null}
				</ul>
			)}

			{files.some(isOpenedCopy) ? (
				<p className="text-xs text-(--color-text-secondary)">
					{files.length === 1 ? "This file was locked." : "One or more files were locked."} The tool works on an opened copy, so the old password and limits are not in the result.
				</p>
			) : null}

			<VisuallyHidden role="status" aria-live="polite">
				{announcement}
			</VisuallyHidden>
		</div>
	);
}

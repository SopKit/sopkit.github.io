"use client";

import * as React from "react";
import { Upload, ClipboardPaste, FolderOpen } from "lucide-react";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { droppedFolders, readFolders, usableFolderFiles } from "./folder-files";
import { DS } from "./tokens";

interface ToolDropzoneProps {
	/** Main CTA line, e.g. "Click or drag your image here". */
	title: string;
	/** Supporting line, e.g. "Supports JPG, PNG, WebP". */
	subtitle?: string;
	/** Accepted MIME types / extensions for the file picker. */
	accept?: string;
	/** Allow selecting multiple files. */
	multiple?: boolean;
	/**
	 * Also take whole folders: a "Choose a folder" button under the zone, and
	 * dropped folders. `onFiles` gets the files inside that match `accept`,
	 * subfolders included, in name order. Implies `multiple`.
	 */
	directory?: boolean;
	/** Called with the chosen or dropped files. */
	onFiles: (files: File[]) => void;
	/** Optional leading icon (defaults to Upload). */
	icon?: React.ReactNode;
	/** Disable interaction (e.g. while processing). */
	disabled?: boolean;
	className?: string;
	/** Enable global paste listener for files/images */
	enablePaste?: boolean;
}

const neverChanges = () => () => {};
const hasFolderPicker = () =>
	"webkitdirectory" in HTMLInputElement.prototype && window.matchMedia("(any-pointer: fine)").matches;

/**
 * The one canonical file-upload zone for all tools. Keyboard accessible
 * (Enter/Space opens the picker), supports drag-and-drop with a visible
 * active state, clipboard paste (Cmd+V), and announces itself (and each
 * accepted selection, via a polite live region) to screen readers.
 *
 * Styled with Astryx tokens (see `DS.dropzone`). It does not wrap the Astryx
 * `FileInput` dropzone: that component is a controlled value holder that
 * renders its own file list, while tools need a fire-and-forget `onFiles`
 * callback with a custom title/subtitle/icon and clipboard paste.
 */
export function ToolDropzone({
	title,
	subtitle,
	accept,
	multiple: multipleProp = false,
	directory = false,
	onFiles,
	icon,
	disabled = false,
	className,
	enablePaste = true,
}: ToolDropzoneProps) {
	const multiple = multipleProp || directory;
	const inputRef = React.useRef<HTMLInputElement>(null);
	const folderRef = React.useRef<HTMLInputElement>(null);
	const [folderProblem, setFolderProblem] = React.useState("");
	// Phones and tablets pick files, not folders, so the button needs a mouse or trackpad.
	const canPickFolder = React.useSyncExternalStore(neverChanges, hasFolderPicker, () => false);
	const [dragging, setDragging] = React.useState(false);
	const [announcement, setAnnouncement] = React.useState("");

	const emit = React.useCallback(
		(files: File[]) => {
			setFolderProblem("");
			onFiles(files);
			setAnnouncement(
				files.length === 1
					? `Selected ${files[0].name}`
					: `Selected ${files.length} files`,
			);
		},
		[onFiles],
	);

	const emitFolder = React.useCallback(
		(files: File[]) => {
			const usable = usableFolderFiles(files, accept);
			if (usable.length > 0) emit(usable);
			else setFolderProblem("That folder has no files of the right type.");
		},
		[accept, emit],
	);

	const openPicker = React.useCallback(() => {
		if (!disabled) inputRef.current?.click();
	}, [disabled]);

	const handleKeyDown = (event: React.KeyboardEvent) => {
		if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			openPicker();
		}
	};

	// Clipboard Paste Support (Cmd+V / Ctrl+V)
	React.useEffect(() => {
		if (!enablePaste || disabled) return;

		const handlePaste = (e: ClipboardEvent) => {
			const items = e.clipboardData?.items;
			if (!items) return;

			const pastedFiles: File[] = [];
			for (let i = 0; i < items.length; i++) {
				const item = items[i];
				if (item.kind === "file") {
					const file = item.getAsFile();
					if (file) pastedFiles.push(file);
				}
			}

			if (pastedFiles.length > 0) {
				emit(multiple ? pastedFiles : pastedFiles.slice(0, 1));
			}
		};

		window.addEventListener("paste", handlePaste);
		return () => window.removeEventListener("paste", handlePaste);
	}, [enablePaste, disabled, multiple, emit]);

	return (
		<>
		<div
			role="button"
			tabIndex={disabled ? -1 : 0}
			aria-label={`${title}${subtitle ? `. ${subtitle}` : ""}`}
			aria-disabled={disabled}
			onClick={openPicker}
			onKeyDown={handleKeyDown}
			onDragOver={(event) => {
				event.preventDefault();
				if (!disabled) setDragging(true);
			}}
			onDragLeave={() => setDragging(false)}
			onDrop={(event) => {
				event.preventDefault();
				setDragging(false);
				if (disabled) return;
				const files = Array.from(event.dataTransfer.files);
				const folders = directory ? droppedFolders(event.dataTransfer) : [];
				if (folders.length > 0) {
					// A dropped folder also shows up in `files` as an unreadable entry with its name.
					const names = new Set(folders.map((folder) => folder.name));
					const loose = files.filter((file) => !names.has(file.name));
					void readFolders(folders).then(
						(inside) => emitFolder([...loose, ...inside]),
						() => setFolderProblem("The browser could not read that folder. Choose the files instead."),
					);
					return;
				}
				if (files.length > 0) emit(multiple ? files : files.slice(0, 1));
			}}
			className={cn(
				DS.dropzone.base,
				dragging && DS.dropzone.active,
				disabled && "opacity-60 pointer-events-none",
				className,
			)}
		>
			<input
				type="file"
				ref={inputRef}
				aria-label={`${title}${subtitle ? `. ${subtitle}` : ""}`}
				title={`${title}${subtitle ? `. ${subtitle}` : ""}`}
				onChange={(event) => {
					const files = Array.from(event.target.files ?? []);
					if (files.length > 0) emit(files);
					// Allow re-selecting the same file twice in a row.
					event.target.value = "";
				}}
				accept={accept}
				multiple={multiple}
				className="hidden"
				tabIndex={-1}
			/>
			<div className={DS.dropzone.iconChip}>
				{icon ?? <Upload aria-hidden="true" className="h-7 w-7 text-(--color-text-primary)" />}
			</div>
			<div className="min-w-0 space-y-1.5 [overflow-wrap:anywhere]">
				<p className={DS.dropzone.title}>{title}</p>
				{subtitle ? (
					<p className={DS.dropzone.subtitle}>{subtitle}</p>
				) : null}
				{enablePaste && !disabled && (
					<p className="text-[11px] font-mono text-(--color-text-secondary) inline-flex items-center gap-1 pt-1">
						<ClipboardPaste aria-hidden="true" className="h-3 w-3 inline" />
						<span>or paste from clipboard (Ctrl / ⌘+V)</span>
					</p>
				)}
			</div>
		</div>
		{directory && canPickFolder ? (
			<div className="mt-3 flex justify-center">
				<input
					type="file"
					ref={folderRef}
					aria-label="Choose a folder"
					onChange={(event) => {
						const files = Array.from(event.target.files ?? []);
						if (files.length > 0) emitFolder(files);
						event.target.value = "";
					}}
					multiple
					{...{ webkitdirectory: "" }}
					className="hidden"
					tabIndex={-1}
				/>
				<Button type="button" variant="outline" disabled={disabled} onClick={() => folderRef.current?.click()}>
					<FolderOpen aria-hidden="true" className="h-4 w-4" />
					Choose a folder
				</Button>
			</div>
		) : null}
		{folderProblem ? (
			<p role="alert" className="mt-2 text-center text-sm font-medium text-(--color-text-error)">
				{folderProblem}
			</p>
		) : null}
		{/* Outside the role="button" box, whose aria-label would mask it. */}
		<VisuallyHidden role="status" aria-live="polite">
			{announcement}
		</VisuallyHidden>
		</>
	);
}

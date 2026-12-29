"use client";

import { Check, Copy, Download } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ToolField } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const SELECT_CLASS =
	"h-11 min-h-11 w-full min-w-0 rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) outline-none focus-visible:border-(--color-accent) focus-visible:ring-2 focus-visible:ring-(--color-accent)/30";

export const PRE_CLASS =
	"overflow-auto whitespace-pre-wrap break-words rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-4 font-mono text-sm leading-relaxed text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)";

interface CopyButtonProps {
	text: string;
	/** Visible label. */
	label?: string;
	/** Full name for screen readers when several copy buttons share a page. */
	ariaLabel?: string;
	variant?: "outline" | "ghost" | "default";
	className?: string;
	/** For rows of a table: only the icon is visible. */
	iconOnly?: boolean;
}

export function CopyButton({ text, label = "Copy", ariaLabel, variant = "outline", className, iconOnly = false }: CopyButtonProps) {
	const [state, setState] = useState<"idle" | "done" | "blocked">("idle");
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(text);
			setState("done");
		} catch {
			setState("blocked");
		}
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setState("idle"), 2500);
	};

	const shown = state === "done" ? "Copied" : state === "blocked" ? "Select and press Ctrl+C" : label;
	return (
		<>
			<Button type="button" size="sm" variant={variant} disabled={!text} onClick={copy} aria-label={state === "idle" ? (ariaLabel ?? label) : shown} className={cn("shrink-0", className)}>
				{state === "done" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
				{(!iconOnly || state === "blocked") && shown}
			</Button>
			<span role="status" className="sr-only">
				{state === "done" ? "Copied to the clipboard" : state === "blocked" ? "The browser blocked copying" : ""}
			</span>
		</>
	);
}

export function saveFile(content: BlobPart, name: string, type = "text/plain;charset=utf-8") {
	const url = URL.createObjectURL(new Blob([content], { type }));
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function SaveButton({ content, name, type, label = "Download", disabled }: { content: BlobPart; name: string; type?: string; label?: string; disabled?: boolean }) {
	return (
		<Button type="button" size="sm" variant="outline" disabled={disabled} onClick={() => saveFile(content, name, type)}>
			<Download className="h-3.5 w-3.5" aria-hidden="true" />
			{label}
		</Button>
	);
}

interface SelectFieldProps<T extends string> {
	label: string;
	value: T;
	/** The type comes from `value` alone, so a state setter fits without a wrapper. */
	onChange: (value: NoInfer<T>) => void;
	options: { value: NoInfer<T>; label: string }[];
	hint?: ReactNode;
	className?: string;
}

export function SelectField<T extends string>({ label, value, onChange, options, hint, className }: SelectFieldProps<T>) {
	return (
		<ToolField label={label} hint={hint} className={className}>
			<select className={SELECT_CLASS} value={value} onChange={(event) => onChange(event.target.value as T)}>
				{options.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
		</ToolField>
	);
}

export function SwitchRow({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (checked: boolean) => void }) {
	return (
		<div className="flex items-start justify-between gap-4">
			<label htmlFor={id} className="cursor-pointer text-sm text-(--color-text-primary)">
				{label}
				{hint && <span className="mt-0.5 block text-xs text-(--color-text-secondary)">{hint}</span>}
			</label>
			<Switch id={id} aria-label={label} checked={checked} onCheckedChange={onChange} />
		</div>
	);
}

export function ErrorNote({ children }: { children: ReactNode }) {
	return (
		<p role="alert" className="rounded-(--radius-container) border border-(--color-border-emphasized) bg-(--color-background-muted) px-4 py-3 text-sm text-(--color-text-error)">
			{children}
		</p>
	);
}

export function NoteList({ notes, className }: { notes: string[]; className?: string }) {
	if (!notes.length) return null;
	return (
		<ul className={cn("list-disc space-y-1 pl-5 text-sm text-(--color-text-secondary)", className)}>
			{notes.map((note) => (
				<li key={note}>{note}</li>
			))}
		</ul>
	);
}

/** Heading row of a result panel: title on the left, buttons on the right, wrapping on phones. */
export function ResultHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-2">
			<h2 className="text-sm font-semibold text-(--color-text-primary)">{title}</h2>
			<div className="flex flex-wrap items-center gap-2">{children}</div>
		</div>
	);
}

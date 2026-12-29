"use client";

import * as React from "react";
import { Check, Copy, Download, Printer, RotateCcw } from "lucide-react";
import { ToolField, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { countChars, countWords, findGaps, toIsoDate, type DateStyle } from "@/lib/writers/draft";

/** Shared form rows and the editable draft panel for the letter, message and policy builders. */

interface TextRowProps {
	label: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	hint?: React.ReactNode;
	error?: React.ReactNode;
	type?: string;
	inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
	autoComplete?: string;
}

export function TextRow({ label, value, onChange, hint, error, type = "text", autoComplete = "off", ...rest }: TextRowProps) {
	return (
		<ToolField
			label={label}
			value={value}
			type={type}
			hint={hint}
			error={error}
			autoComplete={autoComplete}
			onChange={(event) => onChange(event.target.value)}
			{...rest}
		/>
	);
}

interface AreaRowProps {
	label: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	hint?: React.ReactNode;
	rows?: "short" | "tall";
}

export function AreaRow({ label, value, onChange, placeholder, hint, rows = "short" }: AreaRowProps) {
	return (
		<ToolField label={label} hint={hint}>
			<Textarea
				value={value}
				placeholder={placeholder}
				onChange={(event) => onChange(event.target.value)}
				className={rows === "tall" ? "min-h-48" : "min-h-24"}
			/>
		</ToolField>
	);
}

interface ChoiceRowProps<T extends string> {
	label: string;
	value: T;
	onChange: (value: T) => void;
	options: readonly { value: T; label: string }[];
	hint?: React.ReactNode;
}

export function ChoiceRow<T extends string>({ label, value, onChange, options, hint }: ChoiceRowProps<T>) {
	const id = React.useId();
	return (
		<ToolField label={label} fieldId={id} hint={hint}>
			<Select value={value} onValueChange={(next: string) => onChange(next as T)}>
				<SelectTrigger id={id} aria-label={label} className="w-full h-11">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{options.map((option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</ToolField>
	);
}

interface CheckRowProps {
	label: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
	hint?: string;
}

export function CheckRow({ label, checked, onChange, hint }: CheckRowProps) {
	const id = React.useId();
	return (
		<div className="flex items-start gap-3 py-1">
			<Checkbox id={id} checked={checked} onCheckedChange={onChange} />
			<div className="min-w-0">
				<label htmlFor={id} className="block cursor-pointer text-sm text-(--color-text-primary)">
					{label}
				</label>
				{hint ? <p className="text-xs text-(--color-text-secondary)">{hint}</p> : null}
			</div>
		</div>
	);
}

/** "Fill with an example" / "Clear" pair, so nobody sends sample details by accident. */
export function ExampleButtons({ onExample, onClear }: { onExample: () => void; onClear: () => void }) {
	return (
		<div className="flex flex-wrap gap-2">
			<Button type="button" variant="outline" size="sm" onClick={onExample}>
				Fill with an example
			</Button>
			<Button type="button" variant="ghost" size="sm" onClick={onClear}>
				Clear the form
			</Button>
		</div>
	);
}

/** Today's date and the reader's date order, known only after mount (no hydration mismatch). */
export function useToday(): { today: string; dateStyle: DateStyle } {
	const [state, setState] = React.useState<{ today: string; dateStyle: DateStyle }>({ today: "", dateStyle: "dmy" });
	React.useEffect(() => {
		const now = new Date();
		const local = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
		setState({
			today: toIsoDate(local),
			dateStyle: /^en-US|^en$/i.test(navigator.language) ? "mdy" : "dmy",
		});
	}, []);
	return state;
}

function useCopy(): [boolean, string | null, (text: string) => Promise<void>] {
	const [copied, setCopied] = React.useState(false);
	const [error, setError] = React.useState<string | null>(null);
	const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
	React.useEffect(() => () => {
		if (timer.current) clearTimeout(timer.current);
	}, []);
	const copy = React.useCallback(async (text: string) => {
		try {
			await navigator.clipboard.writeText(text);
			setError(null);
			setCopied(true);
			if (timer.current) clearTimeout(timer.current);
			timer.current = setTimeout(() => setCopied(false), 2000);
		} catch {
			setError("Your browser blocked copying. Select the text and press Ctrl+C or ⌘C.");
		}
	}, []);
	return [copied, error, copy];
}

/** A copy button that reports success and failure in words. */
export function CopyButton({ text, label = "Copy", disabled }: { text: string; label?: string; disabled?: boolean }) {
	const [copied, error, copy] = useCopy();
	return (
		<>
			<Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => copy(text)}>
				{copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
				{copied ? "Copied" : label}
			</Button>
			{error ? (
				<span role="alert" className="text-xs text-(--color-text-error)">
					{error}
				</span>
			) : null}
		</>
	);
}

function download(text: string, filename: string) {
	const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Print only the draft, through a hidden frame, so the site header never reaches the paper. */
function printDraft(text: string, title: string) {
	const frame = document.createElement("iframe");
	frame.setAttribute("aria-hidden", "true");
	frame.tabIndex = -1;
	frame.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0";
	document.body.appendChild(frame);
	const doc = frame.contentDocument;
	const view = frame.contentWindow;
	if (!doc || !view) {
		frame.remove();
		return;
	}
	doc.title = title;
	const style = doc.createElement("style");
	style.textContent = "@page{margin:22mm}body{margin:0;color:#000;background:#fff}div{white-space:pre-wrap;overflow-wrap:anywhere;font:12pt/1.5 Georgia,'Times New Roman',serif}";
	doc.head.appendChild(style);
	const sheet = doc.createElement("div");
	sheet.textContent = text;
	doc.body.appendChild(sheet);
	view.addEventListener("afterprint", () => setTimeout(() => frame.remove(), 0));
	view.focus();
	view.print();
}

export interface DraftPanelProps {
	title: string;
	/** Text built from the form. */
	draft: string;
	filename: string;
	/** Show a Print button (letters and policies). */
	printable?: boolean;
	/** Warn when the text is longer than this many characters. */
	limit?: { max: number; what: string };
	note?: React.ReactNode;
	tall?: boolean;
	/** Extra checks run on the text as it stands, including the visitor's edits. */
	check?: (text: string) => string[];
	children?: React.ReactNode;
}

/**
 * The generated draft in an editable box. Typing in the box pauses updates
 * from the form until the visitor asks for a rebuild, so edits are never lost.
 */
export function DraftPanel({ title, draft, filename, printable, limit, note, tall, check, children }: DraftPanelProps) {
	const [edited, setEdited] = React.useState<{ text: string; from: string } | null>(null);
	const text = edited ? edited.text : draft;
	const outdated = edited !== null && edited.from !== draft;
	const gaps = React.useMemo(() => findGaps(text), [text]);
	const warnings = React.useMemo(() => (check ? check(text) : []), [check, text]);
	const chars = countChars(text);
	const over = limit ? chars - limit.max : 0;
	const boxId = React.useId();

	return (
		<ToolPanel>
			<ToolSectionTitle title={<label htmlFor={boxId}>{title}</label>} />
			<Textarea
				id={boxId}
				value={text}
				spellCheck
				onChange={(event) => setEdited({ text: event.target.value, from: edited?.from ?? draft })}
				className={tall ? "min-h-[34rem]" : "min-h-72"}
			/>
			<div className="flex flex-wrap items-center gap-2">
				<CopyButton text={text} disabled={!text.trim()} />
				<Button type="button" variant="outline" size="sm" disabled={!text.trim()} onClick={() => download(text, filename)}>
					<Download className="h-4 w-4" aria-hidden="true" />
					Save .txt
				</Button>
				{printable ? (
					<Button type="button" variant="outline" size="sm" disabled={!text.trim()} onClick={() => printDraft(text, title)}>
						<Printer className="h-4 w-4" aria-hidden="true" />
						Print or PDF
					</Button>
				) : null}
				{edited ? (
					<Button type="button" variant="ghost" size="sm" onClick={() => setEdited(null)}>
						<RotateCcw className="h-4 w-4" aria-hidden="true" />
						Rebuild from the form
					</Button>
				) : null}
			</div>
			<p className="text-xs text-(--color-text-secondary)">
				{countWords(text)} words, {chars}
				{limit ? ` of ${limit.max}` : ""} characters
			</p>
			<div role="status" className="space-y-1 text-sm">
				{over > 0 ? (
					<p className="font-medium text-(--color-text-error)">
						{over} characters too long for {limit?.what}.
					</p>
				) : null}
				{gaps.length > 0 ? (
					<p className="text-(--color-text-primary)">
						<span className="font-medium">Still to fill in:</span> {gaps.join(", ")}
					</p>
				) : null}
				{warnings.length > 0 ? (
					<ul className="list-disc space-y-1 pl-5 text-(--color-text-primary)">
						{warnings.map((warning) => (
							<li key={warning}>{warning}</li>
						))}
					</ul>
				) : null}
				{outdated ? (
					<p className="text-(--color-text-secondary)">
						You edited this draft, so new form entries are not added to it. Use Rebuild from the form to start again from your entries.
					</p>
				) : null}
			</div>
			{note ? <div className="text-xs leading-relaxed text-(--color-text-secondary)">{note}</div> : null}
			{children}
		</ToolPanel>
	);
}

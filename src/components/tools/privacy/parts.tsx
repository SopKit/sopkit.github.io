"use client";

/** Parts shared by the privacy, email and domain tools: a labelled text area, a finding, a text to copy or save, and a request that cleans up after itself. */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Download } from "lucide-react";
import { ToolField } from "@/components/tools/shared/design-system";
import { CopyButton } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function TextField({ id, label, value, onChange, placeholder, hint, error, tall, mono }: {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	hint?: ReactNode;
	error?: ReactNode;
	tall?: boolean;
	mono?: boolean;
}) {
	return (
		<ToolField label={label} fieldId={id} hint={hint} error={error}>
			<Textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} spellCheck={false} className={cn(tall ? "min-h-56" : "min-h-24", mono && "font-mono text-xs")} />
		</ToolField>
	);
}

export type Tone = "good" | "warn" | "bad" | "info";
const TONES: Record<Tone, string> = {
	good: "text-(--color-text-success)",
	warn: "text-(--color-text-warning)",
	bad: "text-(--color-text-error)",
	info: "text-(--color-text-secondary)",
};

/** One result: a word that says how serious it is, a title, and what to do about it. */
export function Finding({ tone, tag, title, children }: { tone: Tone; tag?: string; title: ReactNode; children?: ReactNode }) {
	return (
		<li className="border-t border-(--color-border) py-3 first:border-t-0 first:pt-0 last:pb-0">
			<p className="text-sm font-medium [overflow-wrap:anywhere]">
				{tag && <span className={cn("mr-2 font-semibold", TONES[tone])}>{tag}</span>}
				{title}
			</p>
			{children && <div className="mt-1 space-y-1 text-sm text-(--color-text-secondary) [overflow-wrap:anywhere]">{children}</div>}
		</li>
	);
}

export function Findings({ children }: { children: ReactNode }) {
	return <ul className="list-none p-0">{children}</ul>;
}

/** A quotation from the visitor's own data, such as a DNS record or a line of a file. */
export function Quote({ children }: { children: ReactNode }) {
	return <pre className="max-h-48 overflow-auto rounded-(--radius-container) bg-(--color-background-muted) p-3 font-mono text-xs whitespace-pre-wrap text-(--color-text-primary) [overflow-wrap:anywhere]">{children}</pre>;
}

/** A finished text with copy and save buttons. */
export function TextOutput({ label, text, fileName, what, mono }: { label: string; text: string; fileName: string; what: string; mono?: boolean }) {
	const save = () => {
		const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = fileName;
		document.body.append(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	};
	return (
		<section aria-label={label} className="space-y-3">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h2 className="text-sm font-semibold">{label}</h2>
				<div className="flex flex-wrap gap-2">
					<CopyButton text={text} what={what} />
					<Button type="button" variant="outline" size="sm" className="min-h-9" disabled={!text} onClick={save} aria-label={`Download ${what}`}>
						<Download className="h-3.5 w-3.5" aria-hidden="true" />
						Download
					</Button>
				</div>
			</div>
			{/* Focusable, so that the text can be scrolled with the keyboard. */}
			<pre tabIndex={0} className={cn("max-h-[32rem] overflow-auto rounded-(--radius-container) border border-(--color-border) bg-(--color-background-muted) p-4 text-sm whitespace-pre-wrap [overflow-wrap:anywhere]", mono ? "font-mono text-xs" : "font-sans")}>
				{text}
			</pre>
		</section>
	);
}

/** Runs one request at a time. A new one, or leaving the page, cancels the last. */
export function useRequest(seconds = 15) {
	const current = useRef<AbortController | null>(null);
	const [busy, setBusy] = useState(false);
	useEffect(() => () => current.current?.abort(), []);

	const cancel = useCallback(() => {
		current.current?.abort();
		current.current = null;
		setBusy(false);
	}, []);

	const run = useCallback(
		async <T,>(job: (signal: AbortSignal) => Promise<T>, done: (value: T) => void, failed: (reason: "slow" | "failed", error: Error) => void) => {
			current.current?.abort();
			const controller = new AbortController();
			current.current = controller;
			let slow = false;
			const timer = setTimeout(() => {
				slow = true;
				controller.abort();
			}, seconds * 1000);
			setBusy(true);
			try {
				const value = await job(controller.signal);
				if (current.current === controller) done(value);
			} catch (e) {
				// A cancelled request belongs to a newer one or to a page that is gone.
				if (current.current === controller && (slow || !controller.signal.aborted)) failed(slow ? "slow" : "failed", e as Error);
			} finally {
				clearTimeout(timer);
				if (current.current === controller) setBusy(false);
			}
		},
		[seconds],
	);
	return { busy, run, cancel };
}

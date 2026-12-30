"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ContinueWith, ToolDropzone, ToolField, ToolFileBar, ToolPanel, ToolSectionTitle, useRevealResult } from "@/components/tools/shared/design-system";
import { isOpenedCopy } from "@/lib/pdf/unlock";
import PdfPagePeek from "./PdfPagePeek";

/** Pieces shared by the PDF tools: choosing a file, running a job, showing the result. */

export interface PdfResult {
	blob: Blob;
	name: string;
	summary: string;
	/** 1-based page to show first in the preview. */
	startPage?: number;
}

/** One job at a time. A new file or setting makes the running job and the old result void. */
export function usePdfJob() {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [result, setResult] = useState<(PdfResult & { url: string }) | null>(null);
	const run = useRef(0);

	useEffect(() => () => {
		if (result) URL.revokeObjectURL(result.url);
	}, [result]);
	useEffect(() => () => {
		run.current++;
	}, []);

	const clear = useCallback((message = "") => {
		run.current++;
		setBusy(false);
		setResult(null);
		setError(message);
	}, []);

	const start = useCallback(async (work: () => Promise<PdfResult>, fallback: string) => {
		const id = ++run.current;
		setBusy(true);
		setError("");
		setResult(null);
		try {
			const done = await work();
			if (run.current === id) setResult({ ...done, url: URL.createObjectURL(done.blob) });
		} catch (cause) {
			if (run.current === id) setError(cause instanceof Error && cause.message ? cause.message : fallback);
		} finally {
			if (run.current === id) setBusy(false);
		}
	}, []);

	return { busy, error, result, clear, start };
}

/** Holds the chosen PDF. A file that cannot be opened is refused at once, with the reason. */
export function usePdfFile(clear: (message?: string) => void) {
	const [file, setFile] = useState<File | null>(null);
	const [pageCount, setPageCount] = useState(0);
	const [refused, setRefused] = useState("");
	const turn = useRef(0);
	const choose = useCallback(async ([next]: File[]) => {
		if (!next) return;
		const id = ++turn.current;
		clear();
		setRefused("");
		setFile(next);
		setPageCount(0);
		try {
			const { openPdf } = await import("@/lib/pdf/open-pdf");
			const pdf = await openPdf(next);
			if (turn.current === id) setPageCount(pdf.getPageCount());
		} catch (cause) {
			if (turn.current !== id) return;
			setFile(null);
			clear();
			setRefused(cause instanceof Error ? cause.message : "The PDF could not be opened.");
		}
	}, [clear]);
	const remove = useCallback(() => {
		turn.current++;
		setFile(null);
		setPageCount(0);
		setRefused("");
		clear();
	}, [clear]);
	return { file, pageCount, refused, choose, remove };
}

export const fileSize = (bytes: number) => (bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(2)} MB`);

export function PdfFilePanel({ file, pageCount, refused = "", onFiles, onRemove, subtitle = "One PDF, also one with a password", keepLocked }: { file: File | null; pageCount: number; /** Why the last chosen file was not taken. */ refused?: string; onFiles: (files: File[]) => void; onRemove: () => void; subtitle?: string; /** See ToolDropzone. */ keepLocked?: boolean }) {
	return (
		<ToolPanel>
			<ToolSectionTitle title="PDF file" />
			{file ? (
				<ToolFileBar className="flex flex-wrap items-center justify-between gap-2">
					<span className="min-w-0 break-all">
						{file.name} · {fileSize(file.size)}
						{pageCount > 0 && ` · ${pageCount} ${pageCount === 1 ? "page" : "pages"}`}
					</span>
					<Button type="button" variant="ghost" size="sm" onClick={onRemove}>
						<Trash2 className="h-4 w-4" aria-hidden="true" /> Remove file
					</Button>
				</ToolFileBar>
			) : (
				<ToolDropzone title="Drop a PDF here or click to choose" subtitle={subtitle} accept=".pdf,application/pdf" keepLocked={keepLocked} onFiles={onFiles} />
			)}
			<ErrorNote message={refused} />
			{isOpenedCopy(file) && <p className="text-sm text-(--color-text-secondary)">This file was locked. The tool works on an opened copy, so the old password and limits are not in the result.</p>}
		</ToolPanel>
	);
}

/** Comes into view by itself: on a phone the settings can push it far below the button or the file box. */
export function ErrorNote({ message }: { message: string }) {
	const place = useRef<HTMLParagraphElement>(null);
	useEffect(() => {
		if (message) place.current?.scrollIntoView({ block: "nearest" });
	}, [message]);
	return message ? (
		<p ref={place} role="alert" className="whitespace-pre-line text-sm text-(--color-text-error)">
			{message}
		</p>
	) : null;
}

export function RunButton({ busy, busyLabel, icon, children, disabled, onClick }: { busy: boolean; busyLabel: string; icon: ReactNode; children: ReactNode; disabled?: boolean; onClick: () => void }) {
	return (
		<Button type="button" size="lg" onClick={onClick} disabled={busy || disabled}>
			{busy ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : icon}
			{busy ? busyLabel : children}
		</Button>
	);
}

export function PdfResultPanel({ title, result, peek = true }: { title: string; result: (PdfResult & { url: string }) | null; peek?: boolean }) {
	const place = useRevealResult<HTMLDivElement>(result);
	return (
		<div ref={place} aria-live="polite" className="scroll-mt-20">
			{result && (
				<ToolPanel>
					<ToolSectionTitle title={title} />
					<p className="whitespace-pre-line text-sm">{result.summary}</p>
					<Button asChild size="lg">
						<a href={result.url} download={result.name}>
							<Download className="h-4 w-4" aria-hidden="true" /> Download {result.name.toLowerCase().endsWith(".zip") ? "ZIP" : "PDF"} ({fileSize(result.blob.size)})
						</a>
					</Button>
					{peek && <PdfPagePeek file={result.blob} startPage={result.startPage} label={title} />}
					<ContinueWith files={[result]} />
				</ToolPanel>
			)}
		</div>
	);
}

export function Choice({ id, label, value, options, onChange, hint }: { id: string; label: string; value: string; options: string[]; onChange: (value: string) => void; hint?: string }) {
	return (
		<ToolField label={label} htmlFor={id} hint={hint}>
			<Select value={value} onValueChange={onChange}>
				<SelectTrigger id={id} className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{options.map((option) => (
						<SelectItem key={option} value={option}>
							{option}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</ToolField>
	);
}

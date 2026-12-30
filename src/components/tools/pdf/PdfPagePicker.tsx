"use client";

import { useMemo, useRef, useState } from "react";
import { Check, FileOutput, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { cn } from "@/lib/utils";
import { ErrorNote, PdfFilePanel, PdfResultPanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import PdfThumbs from "./PdfThumbs";
import { usePdfView } from "./usePdfView";

/** "1, 3-5" for a set of zero-based page numbers. */
function listOf(pages: Set<number>): string {
	const sorted = [...pages].sort((a, b) => a - b);
	const parts: string[] = [];
	for (let i = 0; i < sorted.length; ) {
		let end = i;
		while (sorted[end + 1] === sorted[end] + 1) end++;
		parts.push(end === i ? `${sorted[i] + 1}` : `${sorted[i] + 1}-${sorted[end] + 1}`);
		i = end + 1;
	}
	return parts.join(", ");
}

/** The pages named so far, ignoring a half-typed end, so the pictures follow the typing. */
function readList(text: string, total: number): Set<number> {
	const pages = new Set<number>();
	for (const token of text.split(/[\s,;]+/)) {
		const match = /^(\d+)(?:([-–])(\d+)?)?$/.exec(token);
		if (!match) continue;
		const start = Number(match[1]);
		const end = match[3] ? Number(match[3]) : match[2] ? total : start;
		for (let page = Math.max(1, Math.min(start, end)); page <= Math.min(total, Math.max(start, end)); page++) pages.add(page - 1);
	}
	return pages;
}

const TEXT = {
	delete: { title: "Pages to delete", action: "Delete pages", busy: "Deleting pages...", mark: "deleted", done: "PDF without the deleted pages", suffix: "pages-deleted" },
	extract: { title: "Pages to extract", action: "Extract pages", busy: "Extracting pages...", mark: "taken out", done: "Extracted pages", suffix: "extracted" },
} as const;

/** Pick pages by picture or by number, then drop them or keep only them. */
export default function PdfPagePicker({ mode }: { mode: "delete" | "extract" }) {
	const text = TEXT[mode];
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	const [list, setList] = useState("");
	const last = useRef<number | null>(null);
	const picked = useMemo(() => readList(list, pageCount), [list, pageCount]);

	const change = (next: string) => {
		clear();
		setList(next);
	};
	const toggle = (index: number, shift: boolean) => {
		const next = new Set(picked);
		const on = !next.has(index);
		const from = shift && last.current !== null ? last.current : index;
		for (let page = Math.min(from, index); page <= Math.max(from, index); page++) {
			if (on) next.add(page);
			else next.delete(page);
		}
		last.current = index;
		change(listOf(next));
	};

	const run = () =>
		start(async () => {
			const [{ openPdf, parsePageList, pagesWord, PdfFileError, fileStem }, { copyDetails, keepPages }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/keep-pages")]);
			const pdf = await openPdf(file ?? undefined);
			if (!list.trim()) throw new PdfFileError(mode === "delete" ? "Click the pages to delete, or type their numbers." : "Click the pages to extract, or type their numbers.");
			const chosen = parsePageList(list, pdf.getPageCount());
			const kept = mode === "extract" ? chosen : pdf.getPageIndices().filter((index) => !chosen.includes(index));
			if (!kept.length) throw new PdfFileError("Every page is marked. A PDF needs at least one page, so unmark one.");
			const output = await keepPages(pdf, kept);
			// Deleting changes a document; extracting makes a new one, which should not carry the old title.
			if (mode === "delete") copyDetails(pdf, output);
			const bytes = await output.save();
			return {
				blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
				name: `${fileStem(file?.name)}-${text.suffix}.pdf`,
				summary: mode === "delete" ? `${pagesWord(chosen.length)} deleted, ${pagesWord(kept.length)} left.` : `${pagesWord(kept.length)} of ${pdf.getPageCount()} saved as a new PDF.`,
			};
		}, "The pages could not be saved.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused}
				file={file}
				pageCount={pageCount}
				onFiles={(files) => {
					setList("");
					last.current = null;
					choose(files);
				}}
				onRemove={remove}
			/>
			{file && pageCount > 0 && (
				<ToolPanel>
					<ToolSectionTitle title={text.title} />
					<ToolField label="Page numbers" placeholder="Click the pictures, or type 2, 5-7" hint={`${picked.size} of ${pageCount} marked. Write ranges as 5-7, and 9- for page 9 to the end.`} value={list} onChange={(event) => change(event.target.value)} />
					{picked.size > 0 && (
						<Button type="button" variant="ghost" size="sm" onClick={() => change("")}>
							<X className="h-4 w-4" aria-hidden="true" /> Unmark all
						</Button>
					)}
					{view && (
						<PdfThumbs
							view={view}
							onPage={toggle}
							stateOf={(index) => ({
								pressed: picked.has(index),
								label: `Page ${index + 1}, ${picked.has(index) ? `will be ${text.mark}` : "not marked"}`,
								badge: picked.has(index) && (
									<span className={cn("absolute inset-0 flex items-center justify-center rounded-(--radius-container)", mode === "delete" ? "bg-black/50" : "bg-black/20")} aria-hidden="true">
										<span className="rounded-(--radius-full) bg-(--color-background-card) p-2 text-(--color-text-primary)">{mode === "delete" ? <Trash2 className="h-5 w-5" /> : <Check className="h-5 w-5" />}</span>
									</span>
								),
							})}
						/>
					)}
				</ToolPanel>
			)}
			<RunButton busy={busy} busyLabel={text.busy} disabled={!file} icon={mode === "delete" ? <Trash2 className="h-4 w-4" aria-hidden="true" /> : <FileOutput className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				{text.action}
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title={text.done} result={result} />
		</ToolShell>
	);
}

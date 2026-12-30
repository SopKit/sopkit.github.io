"use client";

import { useState } from "react";
import { Download, FileType2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolField, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { ErrorNote, fileSize, PdfFilePanel, RunButton, usePdfFile, usePdfJob } from "./pdf-parts";
import { usePdfView } from "./usePdfView";

export default function PDFToWord() {
	const { busy, error, result, clear, start } = usePdfJob();
	const { file, pageCount, refused, choose, remove } = usePdfFile(clear);
	const { view } = usePdfView(pageCount ? file : null);
	const [pages, setPages] = useState("");
	const [step, setStep] = useState("");
	const [sample, setSample] = useState("");

	const run = () =>
		start(async () => {
			const [{ fileStem, pagesWord, parsePageList, PdfFileError }, { pdfToWord }, { loadPdfJs }] = await Promise.all([import("@/lib/pdf/open-pdf"), import("@/lib/pdf/pdf-to-word"), import("@/lib/pdfjs")]);
			if (!file || !view) throw new PdfFileError("Choose a PDF file first.");
			setStep("Reading");
			const chosen = parsePageList(pages, pageCount);
			const done = await pdfToWord(view, await loadPdfJs(), chosen, fileStem(file.name), setStep);
			setSample(done.sample);
			const scans = done.scanned.length;
			const parts = [`${pagesWord(done.pages)}, ${done.words.toLocaleString("en-US")} words`, done.tables ? `${done.tables} ${done.tables === 1 ? "table" : "tables"}` : "", done.pictures ? `${done.pictures} ${done.pictures === 1 ? "picture" : "pictures"}` : ""].filter(Boolean).join(", ");
			return {
				blob: done.blob,
				name: `${fileStem(file.name)}.docx`,
				summary: `${parts}.${scans ? `\n${scans === 1 ? `Page ${done.scanned[0]} is a scan` : `Pages ${done.scanned.join(", ")} are scans`}, so ${scans === 1 ? "it was added as a picture" : "they were added as pictures"}. To edit that text, run the PDF through the OCR PDF tool first and convert the new file.` : ""}${done.layered.length ? `\nThe text on ${done.layered.length === 1 ? "page" : "pages"} ${done.layered.join(", ")} comes from the hidden text layer over a picture. Compare it with the PDF: words missing from that layer are missing here.` : ""}`,
			};
		}, "The PDF could not be converted.");

	return (
		<ToolShell>
			<PdfFilePanel refused={refused} file={file} pageCount={pageCount} onFiles={choose} onRemove={remove} />
			<ToolPanel>
				<ToolSectionTitle title="Pages" />
				<ToolField
					label="Pages to convert"
					placeholder="All pages"
					hint="For example 1, 3-5."
					value={pages}
					onChange={(event) => {
						clear();
						setPages(event.target.value);
					}}
				/>
				<p className="text-sm text-(--color-text-secondary)">You get text you can edit, in paragraphs, with headings, simple tables and pictures. The page design is not copied exactly: columns, colors and text boxes become plain text.</p>
			</ToolPanel>
			<RunButton busy={busy} busyLabel={`${step}...`} disabled={!file || !view} icon={<FileType2 className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Convert to Word
			</RunButton>
			<ErrorNote message={error} />
			<div aria-live="polite">
				{result && (
					<ToolPanel>
						<ToolSectionTitle title="Word document" />
						<p className="whitespace-pre-line text-sm">{result.summary}</p>
						<Button asChild size="lg">
							<a href={result.url} download={result.name}>
								<Download className="h-4 w-4" aria-hidden="true" /> Download DOCX ({fileSize(result.blob.size)})
							</a>
						</Button>
						{sample && (
							<details className="text-sm">
								<summary className="cursor-pointer">Show the first part of the text</summary>
								<pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-(--radius-container) bg-(--color-background-muted) p-3 font-sans">{sample}</pre>
							</details>
						)}
					</ToolPanel>
				)}
			</div>
		</ToolShell>
	);
}

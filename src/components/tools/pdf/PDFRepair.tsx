"use client";

import { useState } from "react";
import { Hammer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolDropzone, ToolFileBar, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { loadPdfJs } from "@/lib/pdfjs";
import { ErrorNote, fileSize, PdfResultPanel, RunButton, usePdfJob } from "./pdf-parts";

/** "2, 5 and 9", cut short when many pages are meant. */
function pageList(pages: number[]): string {
	const shown = pages.slice(0, 12).join(", ");
	return `${pages.length === 1 ? "Page" : "Pages"} ${shown}${pages.length > 12 ? ` and ${pages.length - 12} more` : ""}`;
}

/** Opens the new file in a second PDF program, so a file that still does not open is never offered. */
async function countReadablePages(bytes: Uint8Array): Promise<number> {
	const pdfjs = await loadPdfJs();
	const task = pdfjs.getDocument({ data: bytes.slice(), useSystemFonts: true, useWasm: false, useWorkerFetch: false });
	try {
		const view = await task.promise;
		await view.getPage(1);
		return view.numPages;
	} finally {
		await task.destroy().catch(() => {});
	}
}

export default function PDFRepair() {
	const { busy, error, result, clear, start } = usePdfJob();
	const [file, setFile] = useState<File | null>(null);

	const run = () =>
		start(async () => {
			const [{ repairPdf }, { fileStem, pagesWord, PdfFileError }] = await Promise.all([import("@/lib/pdf/repair"), import("@/lib/pdf/open-pdf")]);
			const chosen = file as File;
			const repaired = await repairPdf(new Uint8Array(await chosen.arrayBuffer()), chosen.name);
			const readable = await countReadablePages(repaired.bytes).catch(() => 0);
			if (readable !== repaired.pages) throw new PdfFileError(`"${chosen.name}" was put together again, but the new file did not pass the opening test, so it is not offered here. Look for another copy of the original.`);
			const { found, pages, lostPages, damagedPages, fontPages } = repaired;
			const lines = [
				found.length ? "What was wrong:" : "No damage was found in the frame of the file. The copy is written fresh from the start, which can help if one program refused the original.",
				...found.map((line) => `• ${line}`),
				`Saved: ${pagesWord(pages)}. The new file was opened again here as a test.`,
			];
			if (lostPages) lines.push(`Not saved: the file lists ${pagesWord(lostPages)} more, but ${lostPages === 1 ? "it is" : "they are"} no longer in it.`);
			if (damagedPages.length) lines.push(`${pageList(damagedPages)}: some text or pictures are missing or damaged. Compare with another copy if you can.`);
			if (fontPages.length) lines.push(`${pageList(fontPages)}: the original font is gone, so letters can look different or be missing.`);
			return { blob: new Blob([repaired.bytes as BlobPart], { type: "application/pdf" }), name: `${fileStem(chosen.name)}-repaired.pdf`, summary: lines.join("\n") };
		}, "The PDF could not be repaired.");

	return (
		<ToolShell>
			<ToolPanel>
				<ToolSectionTitle title="Damaged PDF" />
				{file ? (
					<ToolFileBar className="flex flex-wrap items-center justify-between gap-2">
						<span className="min-w-0 break-all">
							{file.name} · {fileSize(file.size)}
						</span>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								setFile(null);
								clear();
							}}
						>
							<Trash2 className="h-4 w-4" aria-hidden="true" /> Remove file
						</Button>
					</ToolFileBar>
				) : (
					<ToolDropzone
						title="Drop the damaged PDF here or click to choose"
						subtitle="One PDF that does not open or shows errors"
						accept=".pdf,application/pdf"
						onFiles={([next]) => {
							clear();
							setFile(next);
						}}
					/>
				)}
				<p className="text-sm text-(--color-text-secondary)">
					Repairs files that were cut off, have a broken object table or lost their first line. It cannot bring back content that is no longer in the file, and it does not open files with a password.
				</p>
			</ToolPanel>
			<RunButton busy={busy} busyLabel="Repairing..." disabled={!file} icon={<Hammer className="h-4 w-4" aria-hidden="true" />} onClick={run}>
				Repair PDF
			</RunButton>
			<ErrorNote message={error} />
			<PdfResultPanel title="Repaired PDF" result={result} />
		</ToolShell>
	);
}

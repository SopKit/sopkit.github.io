import type { PDFDocument } from "pdf-lib";
import { lockedMessage, openPdf, PdfFileError, readPdfBytes } from "./open-pdf";

/**
 * Opens a PDF for reading its parts, also when it is encrypted. pdf-lib cannot
 * decrypt, so the PDF Unlocker makes a readable copy in memory first. The copy
 * is only looked at and never offered for download.
 */
export async function openForInspection(file: File | undefined, password = ""): Promise<{ pdf: PDFDocument; bytes: Uint8Array; encrypted: boolean }> {
	const bytes = await readPdfBytes(file, "a PDF file");
	const source = file as File;
	try {
		return { pdf: await openPdf(source), bytes, encrypted: false };
	} catch (error) {
		if (!(error instanceof Error) || error.message !== lockedMessage(source.name)) throw error;
	}
	const { readPdfLock } = await import("./pdf-access");
	const lock = await readPdfLock(source, password);
	if (lock === "password") throw new PdfFileError(`"${source.name}" needs a password to open. Type it in the "Open password" box and try again.`);
	if (lock === "wrong-password") throw new PdfFileError(`That password does not open "${source.name}". Check capital letters and try again.`);
	const { loadEngineTool } = await import("@/lib/engines/engine-loader");
	const engine = await loadEngineTool("pdf", "pdf-unlock");
	const made = (await engine?.run?.({ files: [source], password })) as { blob?: Blob }[] | undefined;
	const blob = made?.[0]?.blob;
	if (!blob) throw new PdfFileError(`"${source.name}" is encrypted in a way that this page cannot read.`);
	return { pdf: await openPdf(new File([blob], source.name)), bytes, encrypted: true };
}

import { loadPdfJs } from "@/lib/pdfjs";

/**
 * Plain-language checks for locked, damaged and linearized PDFs.
 *
 * qpdf and pdf-lib report these cases with an exit status or a note for
 * programmers, so the tools ask pdf.js what is really wrong with the file.
 */

export type PdfLock = "none" | "restricted" | "password" | "wrong-password" | "unreadable";

/** Says whether a PDF opens with the given password, and whether it is encrypted at all. */
export async function readPdfLock(file: Blob, password = ""): Promise<PdfLock> {
	const pdfjs = await loadPdfJs();
	const task = pdfjs.getDocument({
		data: new Uint8Array(await file.arrayBuffer()),
		password: password || undefined,
		useWorkerFetch: false,
		useWasm: false,
	});
	try {
		const document = await task.promise;
		const { info } = await document.getMetadata();
		return (info as { EncryptFilterName?: string | null }).EncryptFilterName ? "restricted" : "none";
	} catch (error) {
		if (error instanceof Error && error.name === "PasswordException") {
			return password ? "wrong-password" : "password";
		}
		return "unreadable";
	} finally {
		await task.destroy().catch(() => {});
	}
}

const LIBRARY_ERROR =
	/exited with status|is encrypted|Failed to parse|No PDF header|Invalid PDF|No password given|Incorrect Password|Expected instance of/i;

/**
 * Replaces a library error with one a visitor can act on. Messages the tools
 * wrote themselves (page ranges, margins, cancelled jobs) pass through.
 */
export async function explainPdfError(
	error: unknown,
	files: (File | undefined)[],
	password = "",
): Promise<unknown> {
	if (!(error instanceof Error) || !LIBRARY_ERROR.test(error.message)) return error;
	for (const file of files) {
		if (!file) continue;
		const lock = await readPdfLock(file, password).catch(() => "unreadable" as const);
		if (lock === "none") continue;
		return new Error(lockMessage(lock, file.name));
	}
	return new Error("This PDF opens, but its internal structure could not be processed. Try the PDF Repair tool first.");
}

export function lockMessage(lock: Exclude<PdfLock, "none">, name: string): string {
	switch (lock) {
		case "password":
			return `${name} needs a password to open. Remove it with PDF Unlocker first, then use the unlocked copy here.`;
		case "wrong-password":
			return `That password does not open ${name}. Capital letters count, and this page never guesses passwords.`;
		case "restricted":
			return `${name} is encrypted with permission limits. Remove them with PDF Unlocker first, then use that copy here.`;
		case "unreadable":
			return `${name} could not be read as a PDF. It may be damaged, incomplete or a different kind of file.`;
	}
}

const encoder = new TextEncoder();

/** Returns why a new password cannot be used, or an empty string when it can. */
export function newPasswordProblem(password: string, label: string): string {
	// qpdf reads a leading dash as an option and a leading @ as a file of arguments.
	if (/^[-@]/.test(password)) return `The ${label} cannot start with - or @ here. Put another character first.`;
	// ISO 32000-2 allows 127 bytes of UTF-8. The bundled qpdf 11.0 takes a longer
	// one but writes a file that no password opens, so it must be refused here.
	if (encoder.encode(password).length > 127) return `The ${label} is too long. PDF encryption uses at most 127 bytes.`;
	return "";
}

/**
 * Reads the linearization dictionary that must sit in the first 1024 bytes.
 * Its /L entry has to equal the file length; if it does not, a later save has
 * broken the fast-web layout and viewers ignore it.
 */
export function readLinearization(bytes: Uint8Array): { linearized: boolean; intact: boolean } {
	const head = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
	const dictionary = head.match(/<<[^>]*\/Linearized\s+[\d.]+[^>]*>>/)?.[0];
	if (!dictionary) return { linearized: false, intact: false };
	const length = Number(dictionary.match(/\/L\s+(\d+)/)?.[1]);
	return { linearized: true, intact: length === bytes.length };
}

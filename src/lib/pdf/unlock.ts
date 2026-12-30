/**
 * Opens locked PDFs for the tools that change or read them. Neither pdf-lib nor
 * most of our own code can work on encrypted bytes, so the tool gets a plain
 * copy made in memory. A password is never guessed.
 */

export type PdfDoor =
	/** Not encrypted: use the file as it is. */
	| { state: "open"; file: File }
	/** Encrypted, and opened: `file` is the plain copy. */
	| { state: "opened"; file: File; withPassword: boolean }
	/** Nobody gets in without the password. `wrong` after a failed try. */
	| { state: "locked"; wrong: boolean }
	/** Encrypted in a way that cannot be undone here (certificate or DRM systems). The tool can explain it. */
	| { state: "unknown"; file: File };

const MARK = [...new TextEncoder().encode("/Encrypt")];

/** Whether the bytes name an encryption dictionary. A quick look, so files without one never load qpdf. */
export function mentionsEncryption(bytes: Uint8Array): boolean {
	for (let at = bytes.indexOf(MARK[0]); at >= 0; at = bytes.indexOf(MARK[0], at + 1)) {
		if (MARK.every((byte, offset) => bytes[at + offset] === byte)) return true;
	}
	return false;
}

const openedCopies = new WeakSet<File>();
/** True for a plain copy that this page made from a locked file. */
export const isOpenedCopy = (file: File | null | undefined) => Boolean(file && openedCopies.has(file));

export async function openLockedPdf(file: File, password = "", run?: (input: Blob, args: string[]) => Promise<Uint8Array>): Promise<PdfDoor> {
	if (!password && !mentionsEncryption(new Uint8Array(await file.arrayBuffer()))) return { state: "open", file };
	try {
		const qpdf = run ?? (await import("./qpdf")).runQpdf;
		const bytes = await qpdf(file, [`--password=${password}`, "--decrypt", "/input.pdf", "/output.pdf"]);
		const copy = new File([bytes as BlobPart], file.name, { type: "application/pdf", lastModified: file.lastModified });
		openedCopies.add(copy);
		return { state: "opened", file: copy, withPassword: Boolean(password) };
	} catch (error) {
		if (/invalid password/i.test(error instanceof Error ? error.message : "")) return { state: "locked", wrong: Boolean(password) };
		return { state: "unknown", file };
	}
}

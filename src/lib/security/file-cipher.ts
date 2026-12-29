/**
 * Password encryption for files, in the JSON envelope that Encrypt File has
 * always written, so files from any version open: AES-256-GCM, key from
 * PBKDF2-SHA256 with 600,000 iterations, random salt and IV, and the file name
 * as authenticated data. The name is readable without the password.
 */
import { base64Pieces, CipherError, deriveKey, ITERATIONS, IV, JSON_FORMAT, open, readEnvelope, SALT } from "./text-cipher";

/** Encrypting needs about twice the file size in memory; larger files make phones close the tab. */
export const FILE_LIMIT = 250 * 1024 * 1024;

const NOT_OURS =
	"This file was not encrypted with Encrypt File, or it is damaged. Choose the file whose name ends in .encrypted.json. For encrypted text, use Decrypt Text.";

const megabytes = (size: number) => `${Math.round(size / 1048576).toLocaleString("en-US")} MB`;
const safeName = (name: string) => name.replace(/[\\/\u0000-\u001f]/g, "_").trim();

export interface CipherFile {
	name: string;
	blob: Blob;
}

export async function encryptFile(file: File | undefined, password: string, repeat: string): Promise<CipherFile> {
	if (!file) throw new CipherError("Choose a file first.");
	if (file.size > FILE_LIMIT) {
		throw new CipherError(`This file has ${megabytes(file.size)}. The limit is ${megabytes(FILE_LIMIT)}, because the whole file has to fit into the memory of this tab.`);
	}
	if (!password) throw new CipherError("Enter a password.");
	if (password !== repeat) {
		throw new CipherError("The two passwords are different. Type them again: with a typing mistake in the password the file could never be opened.");
	}
	const salt = crypto.getRandomValues(new Uint8Array(SALT));
	const iv = crypto.getRandomValues(new Uint8Array(IV));
	const metadata = JSON.stringify({ kind: "file", name: file.name, type: file.type });
	const key = await deriveKey(password, salt, ITERATIONS, "encrypt");
	const sealed = new Uint8Array(
		await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(metadata) }, key, await file.arrayBuffer()),
	);
	const start = `{"format":"${JSON_FORMAT}","salt":"${base64Pieces(salt)[0]}","iv":"${base64Pieces(iv)[0]}","metadata":${metadata},"ciphertext":"`;
	return {
		name: `${file.name}.encrypted.json`,
		blob: new Blob([start, ...base64Pieces(sealed), '"}'], { type: "application/octet-stream" }),
	};
}

export async function decryptFile(file: File | undefined, password: string): Promise<CipherFile> {
	if (!file) throw new CipherError("Choose a file first.");
	if (!password) throw new CipherError("Enter the password the file was encrypted with.");
	const sealed = readEnvelope(await file.text(), NOT_OURS);
	const plain = await open(sealed, password);
	return {
		name: safeName(sealed.metadata?.name || "decrypted.txt") || "decrypted",
		blob: new Blob([plain], { type: "application/octet-stream" }),
	};
}

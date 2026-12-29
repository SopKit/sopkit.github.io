/**
 * Password encryption for text: AES-256-GCM with a key from PBKDF2-SHA256.
 *
 * Written format (version 2), as one line of Base64:
 *   1 byte   version, 2
 *   16 bytes random salt
 *   12 bytes random IV
 *   the rest ciphertext, ending in the 16-byte GCM tag
 *
 * Two older formats still open: version 1 (the same layout with 120,000
 * iterations, from the AES page until December 2026) and the JSON envelope that
 * Encrypt Text wrote until then.
 */

type Bytes = Uint8Array<ArrayBuffer>;

/** OWASP's minimum for PBKDF2 with HMAC-SHA-256 (Password Storage Cheat Sheet, read December 2026). */
export const ITERATIONS = 600_000;
const ITERATIONS_BY_VERSION: Record<number, number> = { 1: 120_000, 2: ITERATIONS };
const VERSION = 2;
export const SALT = 16;
export const IV = 12;
const TAG = 16;
/** The JSON envelope: written for files, and for text until December 2026. */
export const JSON_FORMAT = "SOPKIT-AES-GCM-1";
const JSON_FORMATS = new Set([JSON_FORMAT, "JELLYKIT-COMMUNITY-AES-GCM-1", "JELLYKIT-AES-GCM-1"]);

export class CipherError extends Error {}

const NOT_OURS =
	"This is not text encrypted on SopKit. Paste the whole block, from its first character to its last, with nothing in front of it.";
const FAILED =
	"Could not decrypt. Either the password is wrong, or the encrypted data was changed or cut short on the way. The check cannot tell which.";

export async function deriveKey(password: string, salt: Bytes, iterations: number, usage: "encrypt" | "decrypt"): Promise<CryptoKey> {
	const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
	return crypto.subtle.deriveKey(
		{ name: "PBKDF2", salt, iterations, hash: "SHA-256" },
		material,
		{ name: "AES-GCM", length: 256 },
		false,
		[usage],
	);
}

/** Base64 in pieces of a megabyte: a Blob joins them without one huge string in memory. */
export function base64Pieces(bytes: Uint8Array): string[] {
	const pieces: string[] = [];
	// A multiple of 3, so only the last piece ends in "=".
	const size = 3 * 2 ** 18;
	for (let at = 0; at < bytes.length; at += size) {
		let binary = "";
		const piece = bytes.subarray(at, at + size);
		for (let offset = 0; offset < piece.length; offset += 16384) {
			binary += String.fromCharCode(...piece.subarray(offset, offset + 16384));
		}
		pieces.push(btoa(binary));
	}
	return pieces;
}

const toBase64 = (bytes: Uint8Array) => base64Pieces(bytes).join("");

export function fromBase64(text: string): Bytes {
	const bytes = new Uint8Array(Math.floor((text.length * 3) / 4));
	let length = 0;
	for (let at = 0; at < text.length; at += 2 ** 20) {
		const binary = atob(text.slice(at, at + 2 ** 20));
		for (let i = 0; i < binary.length; i++) bytes[length++] = binary.charCodeAt(i);
	}
	return length === bytes.length ? bytes : bytes.slice(0, length);
}

export async function encryptText(text: string, password: string): Promise<string> {
	if (!text) throw new CipherError("Enter the text to encrypt.");
	if (!password) throw new CipherError("Enter a password.");
	const salt = crypto.getRandomValues(new Uint8Array(SALT));
	const iv = crypto.getRandomValues(new Uint8Array(IV));
	const key = await deriveKey(password, salt, ITERATIONS, "encrypt");
	const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text)));
	const packed = new Uint8Array(1 + SALT + IV + sealed.length);
	packed[0] = VERSION;
	packed.set(salt, 1);
	packed.set(iv, 1 + SALT);
	packed.set(sealed, 1 + SALT + IV);
	return toBase64(packed);
}

export interface Sealed {
	salt: Bytes;
	iv: Bytes;
	data: Bytes;
	iterations: number;
	additionalData?: Bytes;
	metadata?: { kind?: string; name?: string; type?: string };
}

function readPacked(text: string): Sealed {
	let packed: Bytes;
	try {
		packed = fromBase64(text);
	} catch {
		throw new CipherError(NOT_OURS);
	}
	const iterations = ITERATIONS_BY_VERSION[packed[0]];
	if (!iterations || packed.length < 1 + SALT + IV + TAG) throw new CipherError(NOT_OURS);
	return {
		salt: packed.slice(1, 1 + SALT),
		iv: packed.slice(1 + SALT, 1 + SALT + IV),
		data: packed.slice(1 + SALT + IV),
		iterations,
	};
}

export function readEnvelope(text: string, notOurs = NOT_OURS): Sealed {
	try {
		const envelope = JSON.parse(text);
		if (!JSON_FORMATS.has(envelope.format)) throw new Error("format");
		const salt = fromBase64(envelope.salt);
		const iv = fromBase64(envelope.iv);
		if (salt.length !== SALT || iv.length !== IV) throw new Error("header");
		return {
			salt,
			iv,
			data: fromBase64(envelope.ciphertext),
			iterations: ITERATIONS,
			additionalData: new TextEncoder().encode(JSON.stringify(envelope.metadata)),
			metadata: envelope.metadata,
		};
	} catch {
		throw new CipherError(notOurs);
	}
}

/** Decrypts and checks in one step; a wrong password and a changed byte look the same. */
export async function open(sealed: Sealed, password: string): Promise<ArrayBuffer> {
	const { salt, iv, data, iterations, additionalData } = sealed;
	const key = await deriveKey(password, salt, iterations, "decrypt");
	try {
		return await crypto.subtle.decrypt({ name: "AES-GCM", iv, ...(additionalData ? { additionalData } : {}) }, key, data);
	} catch {
		throw new CipherError(FAILED);
	}
}

export async function decryptText(input: string, password: string): Promise<string> {
	const text = input.trim();
	if (!text) throw new CipherError("Paste the encrypted text.");
	if (!password) throw new CipherError("Enter the password it was encrypted with.");
	const sealed = text.startsWith("{")
		? // Mail programs break long lines and phones turn straight quotes into curly ones.
			readEnvelope(text.replace(/[\r\n]+/g, "").replace(/[“”„]/g, '"'))
		: // White space and the invisible characters that chat apps insert are not part of Base64.
			readPacked(text.replace(/[\s\u200b-\u200f\u2060\ufeff]+/g, ""));
	return new TextDecoder("utf-8", { ignoreBOM: true }).decode(await open(sealed, password));
}

/** Base32 and Base32hex (RFC 4648 sections 6 and 7), working on bytes. */

export type Base32Alphabet = "standard" | "hex";

const ALPHABETS: Record<Base32Alphabet, string> = {
	standard: "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
	hex: "0123456789ABCDEFGHIJKLMNOPQRSTUV",
};

export function encodeBase32(bytes: Uint8Array, alphabet: Base32Alphabet = "standard", padding = true): string {
	const letters = ALPHABETS[alphabet];
	let result = "";
	let buffer = 0;
	let bits = 0;
	for (const byte of bytes) {
		buffer = ((buffer << 8) | byte) & 0xffff;
		bits += 8;
		while (bits >= 5) {
			bits -= 5;
			result += letters[(buffer >>> bits) & 31];
		}
	}
	if (bits) result += letters[(buffer << (5 - bits)) & 31];
	return padding ? result.padEnd(Math.ceil(result.length / 8) * 8, "=") : result;
}

export function decodeBase32(input: string, alphabet: Base32Alphabet = "standard"): { bytes: Uint8Array; notes: string[] } {
	const letters = ALPHABETS[alphabet];
	const notes: string[] = [];
	// Authenticator secrets are usually shown in lower case and in groups of four.
	const clean = input.replace(/[\s-]+/g, "").toUpperCase().replace(/=+$/, "");
	const wrong = Array.from(clean).find((char) => !letters.includes(char));
	if (wrong) {
		const hint = alphabet === "standard" ? ({ "0": "the letter O", "1": "the letter I or L", "8": "the letter B" } as Record<string, string>)[wrong] : undefined;
		throw new Error(
			wrong === "="
				? "There is an = before the end. Decode one Base32 value at a time."
				: `“${wrong}” is not in this Base32 alphabet (${alphabet === "standard" ? "A–Z and 2–7" : "0–9 and A–V"}).${hint ? ` It may be ${hint} misread.` : ""}`,
		);
	}
	if ([1, 3, 6].includes(clean.length % 8)) {
		throw new Error(`${clean.length} characters is not a possible Base32 length. A character is missing or extra.`);
	}
	const bytes: number[] = [];
	let buffer = 0;
	let bits = 0;
	for (const char of clean) {
		buffer = ((buffer << 5) | letters.indexOf(char)) & 0xfff;
		bits += 5;
		if (bits >= 8) {
			bits -= 8;
			bytes.push((buffer >>> bits) & 255);
		}
	}
	if (bits && buffer & ((1 << bits) - 1)) notes.push("The last character has spare bits that should be zero. They were ignored, but check that it was copied correctly.");
	return { bytes: Uint8Array.from(bytes), notes };
}

export function parseHexBytes(input: string): Uint8Array {
	const compact = input.replace(/0x|\\x/gi, "").replace(/[\s,:-]+/g, "");
	if (!/^[\da-f]*$/i.test(compact)) throw new Error("Hex bytes use the digits 0–9 and A–F.");
	if (compact.length % 2) throw new Error("Hex bytes come in pairs of digits. One digit is missing or extra.");
	return Uint8Array.from(compact.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));
}

const spacedHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(" ");

export interface Base32Values {
	input: string;
	mode: string;
	alphabet: string;
	padding: boolean;
}

export const BASE32_MODES = ["Text to Base32", "Hex bytes to Base32", "Decode Base32"];
export const BASE32_ALPHABETS = ["Standard, A–Z and 2–7", "Extended hex, 0–9 and A–V"];

export function runBase32({ input, mode, alphabet, padding }: Base32Values) {
	const set: Base32Alphabet = alphabet === BASE32_ALPHABETS[1] ? "hex" : "standard";
	if (!input.trim()) throw new Error("Enter something to convert.");
	if (mode !== BASE32_MODES[2]) {
		const bytes = mode === BASE32_MODES[1] ? parseHexBytes(input) : new TextEncoder().encode(input);
		return [{ name: `Base32 (${bytes.length} byte${bytes.length === 1 ? "" : "s"})`, text: encodeBase32(bytes, set, padding) }];
	}
	const { bytes, notes } = decodeBase32(input, set);
	let text: string | null = null;
	try {
		const decoded = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
		if (!/[\u0000-\u0008\u000e-\u001f\u007f]/.test(decoded)) text = decoded;
	} catch {
		// Not text: authenticator secrets are random bytes, so only the hex view makes sense.
	}
	return [
		...(text === null ? [] : [{ name: "Text", text }]),
		{ name: `Hex bytes (${bytes.length})`, text: spacedHex(bytes) },
		...(text === null ? [{ name: "Note", text: "These bytes are not readable text. That is normal for a two-factor (TOTP) secret, which is a random key." }] : []),
		...notes.map((note) => ({ name: "Check", text: note })),
	];
}

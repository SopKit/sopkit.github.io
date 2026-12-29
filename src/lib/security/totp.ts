/**
 * Time-based one-time passwords (RFC 6238, built on HOTP, RFC 4226) and the
 * otpauth:// links that setup QR codes contain.
 * Tested with the vectors of RFC 6238 in tests/unit/totp-generator.test.ts.
 */

export type TotpAlgorithm = "SHA-1" | "SHA-256" | "SHA-512";

export interface TotpSettings {
	secret: string;
	digits: number;
	period: number;
	algorithm: TotpAlgorithm;
}

export const DEFAULT_SETTINGS: Omit<TotpSettings, "secret"> = { digits: 6, period: 30, algorithm: "SHA-1" };

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Base32 as authenticator apps accept it: any case, spaces and hyphens between groups, padding optional. */
export function decodeBase32(text: string): Uint8Array<ArrayBuffer> {
	const cleaned = text.toUpperCase().replace(/[\s-]+/g, "").replace(/=+$/, "");
	if (!cleaned) throw new Error("Enter the secret key.");
	const wrong = Array.from(cleaned).find((char) => !ALPHABET.includes(char));
	if (wrong) {
		throw new Error(
			`“${wrong}” cannot be part of a secret key. Keys use the letters A to Z and the digits 2 to 7${"018".includes(wrong) ? ", so look for a misread O, I or B" : ""}.`,
		);
	}
	const bytes: number[] = [];
	let bits = 0;
	let held = 0;
	for (const char of cleaned) {
		held = ((held << 5) | ALPHABET.indexOf(char)) & 0xfff;
		bits += 5;
		if (bits >= 8) {
			bits -= 8;
			bytes.push((held >> bits) & 255);
		}
	}
	if (bytes.length === 0) throw new Error("This secret key is too short.");
	return new Uint8Array(bytes);
}

export function encodeBase32(bytes: Uint8Array): string {
	let text = "";
	let bits = 0;
	let held = 0;
	for (const byte of bytes) {
		held = ((held << 8) | byte) & 0xfff;
		bits += 8;
		while (bits >= 5) {
			bits -= 5;
			text += ALPHABET[(held >> bits) & 31];
		}
	}
	return bits > 0 ? text + ALPHABET[(held << (5 - bits)) & 31] : text;
}

/** 160 random bits, the length RFC 4226 recommends, as 32 Base32 characters. */
export function newSecret(): string {
	return encodeBase32(crypto.getRandomValues(new Uint8Array(20)));
}

export async function hotp(key: Uint8Array<ArrayBuffer>, counter: number, digits: number, algorithm: TotpAlgorithm): Promise<string> {
	const message = new DataView(new ArrayBuffer(8));
	message.setBigUint64(0, BigInt(counter));
	const hmacKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: algorithm }, false, ["sign"]);
	const mac = new DataView(await crypto.subtle.sign("HMAC", hmacKey, message.buffer));
	const offset = mac.getUint8(mac.byteLength - 1) & 15;
	const value = (mac.getUint32(offset) & 0x7fffffff) % 10 ** digits;
	return String(value).padStart(digits, "0");
}

export function totp(settings: TotpSettings, seconds: number): Promise<string> {
	return hotp(decodeBase32(settings.secret), Math.floor(seconds / settings.period), settings.digits, settings.algorithm);
}

export interface OtpLink extends TotpSettings {
	account: string;
	issuer: string;
}

/** Reads an otpauth:// link. Throws a message for the visitor when it cannot be used. */
export function parseOtpLink(link: string): OtpLink {
	const match = /^otpauth:\/\/([^/?]+)\/?([^?]*)(?:\?(.*))?$/i.exec(link.trim());
	if (!match) throw new Error("This otpauth:// link is not complete. It should look like otpauth://totp/Name?secret=...");
	const [, type, rawLabel, query = ""] = match;
	if (type.toLowerCase() === "hotp") {
		throw new Error("This link is for counter-based codes (HOTP). This page makes time-based codes (TOTP) only.");
	}
	if (type.toLowerCase() !== "totp") throw new Error(`This link has the unknown type “${type}”. Expected otpauth://totp/...`);
	const params = new URLSearchParams(query);
	const secret = params.get("secret") ?? "";
	decodeBase32(secret);
	let label = rawLabel;
	try {
		label = decodeURIComponent(rawLabel);
	} catch {
		// A stray % in the name does not matter for the code.
	}
	const [first, ...rest] = label.split(":");
	const digits = Number(params.get("digits") ?? 6);
	const period = Number(params.get("period") ?? 30);
	const algorithm = (params.get("algorithm") ?? "SHA1").toUpperCase().replace(/^SHA-?/, "SHA-") as TotpAlgorithm;
	const problem = settingsProblem({ digits, period, algorithm });
	if (problem) throw new Error(problem);
	return {
		secret,
		digits,
		period,
		algorithm,
		account: (rest.length > 0 ? rest.join(":") : first).trim(),
		issuer: params.get("issuer") ?? (rest.length > 0 ? first.trim() : ""),
	};
}

export function settingsProblem({ digits, period, algorithm }: Omit<TotpSettings, "secret">): string | null {
	if (!Number.isInteger(digits) || digits < 6 || digits > 8) return "Codes can have 6, 7 or 8 digits.";
	if (!Number.isInteger(period) || period < 5 || period > 600) return "Enter a period from 5 to 600 seconds.";
	if (!["SHA-1", "SHA-256", "SHA-512"].includes(algorithm)) return "The algorithm must be SHA-1, SHA-256 or SHA-512.";
	return null;
}

export function buildOtpLink({ secret, digits, period, algorithm, account, issuer }: OtpLink): string {
	// The colon separates the two names, so the format allows none inside them.
	const [service, user] = [issuer, account || "account"].map((name) => name.replace(/:+/g, " ").trim());
	const label = [service, user].filter(Boolean).map(encodeURIComponent).join(":");
	const params = [`secret=${secret.toUpperCase().replace(/[\s=-]+/g, "")}`];
	if (service) params.push(`issuer=${encodeURIComponent(service)}`);
	params.push(`algorithm=${algorithm.replace("-", "")}`, `digits=${digits}`, `period=${period}`);
	return `otpauth://totp/${label}?${params.join("&")}`;
}

/** Finds personal data and secrets in text by their shape, checks the ones that carry a check digit, and swaps them for placeholders. */

export type PiiType = "name" | "email" | "secret" | "card" | "iban" | "aadhaar" | "pan" | "ssn" | "ip" | "phone" | "postcode";

export const PII_TYPES: { id: PiiType; label: string; hint: string; on: boolean }[] = [
	{ id: "email", label: "Email addresses", hint: "", on: true },
	{ id: "phone", label: "Phone numbers", hint: "10 digits or more, or any number that starts with +", on: true },
	{ id: "card", label: "Payment card numbers", hint: "Only numbers that pass the Luhn check", on: true },
	{ id: "iban", label: "IBAN bank accounts", hint: "Only if the two check digits are right", on: true },
	{ id: "aadhaar", label: "Aadhaar numbers", hint: "12 digits with a correct check digit", on: true },
	{ id: "pan", label: "PAN (India)", hint: "Such as ABCPE1234F", on: true },
	{ id: "ssn", label: "US Social Security numbers", hint: "Written as 123-45-6789", on: true },
	{ id: "ip", label: "IP addresses", hint: "IPv4 and IPv6", on: true },
	{ id: "secret", label: "API keys and tokens", hint: "OpenAI, GitHub, AWS, Google, Slack and Stripe keys, JWTs, private keys", on: true },
	{ id: "postcode", label: "Postcodes", hint: "Also hides other 5 and 6 digit numbers", on: false },
];

const digitsOf = (text: string) => text.replace(/\D/g, "");

export function luhnValid(digits: string): boolean {
	let sum = 0;
	for (let i = 0; i < digits.length; i++) {
		let d = Number(digits[digits.length - 1 - i]);
		if (i % 2 === 1) {
			d *= 2;
			if (d > 9) d -= 9;
		}
		sum += d;
	}
	return digits.length > 0 && sum % 10 === 0;
}

/** Number ranges of the large card networks. Keeps order numbers and timestamps out. */
const CARD_START = /^(?:4\d{12}(?:\d{3}){0,2}|5[1-5]\d{14}|2(?:2[2-9]|[3-6]\d|7[01]|720)\d{12,13}|3[47]\d{13}|3(?:0[0-5]|[689]\d)\d{11}|35\d{14}|6\d{15}|(?:508|81|82)\d{13,14})$/;

function cardValid(text: string): boolean {
	const digits = digitsOf(text);
	return CARD_START.test(digits) && digits.length >= 13 && luhnValid(digits);
}

const VERHOEFF_D = ["0123456789", "1234067895", "2340178956", "3401289567", "4012395678", "5987604321", "6598710432", "7659821043", "8765932104", "9876543210"];
const VERHOEFF_P = ["0123456789", "1576283094", "5803796142", "8916043527", "9453126870", "4286573901", "2793806415", "7046913258"];

/** Aadhaar uses the Verhoeff check digit. */
export function verhoeffValid(digits: string): boolean {
	let c = 0;
	for (let i = 0; i < digits.length; i++) {
		const digit = Number(digits[digits.length - 1 - i]);
		c = Number(VERHOEFF_D[c][Number(VERHOEFF_P[i % 8][digit])]);
	}
	return digits.length > 0 && c === 0;
}

export function ibanValid(text: string): boolean {
	const iban = text.replace(/\s/g, "").toUpperCase();
	if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
	let rest = 0;
	for (const ch of iban.slice(4) + iban.slice(0, 4)) {
		const value = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55);
		for (const d of value) rest = (rest * 10 + Number(d)) % 97;
	}
	return rest === 1;
}

function phoneValid(text: string): boolean {
	const digits = digitsOf(text);
	if (/^\d{4}-\d{2}-\d{2}/.test(text)) return false; // a date
	if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(text)) return false; // an IP address
	if (text.trim().startsWith("+")) return digits.length >= 8 && digits.length <= 15;
	if (digits.startsWith("0")) return digits.length >= 10 && digits.length <= 12;
	if (digits.length === 10) return /^[2-9]/.test(digits);
	return (digits.length === 11 && digits.startsWith("1")) || (digits.length === 12 && /^91[6-9]/.test(digits));
}

function ipv6Valid(text: string): boolean {
	if ((text.match(/:/g) ?? []).length < 2 || !/[0-9a-f]/i.test(text)) return false;
	try {
		return Boolean(new URL(`http://[${text}]/`).hostname);
	} catch {
		return false;
	}
}

const OCTET = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)";

interface Rule {
	type: PiiType;
	pattern: RegExp;
	valid?: (match: string) => boolean;
}

/** Earlier rules win when two match the same characters. */
const RULES: Rule[] = [
	{ type: "secret", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g },
	{ type: "secret", pattern: /\beyJ[\w-]{8,}\.eyJ[\w-]{8,}\.[\w-]*/g },
	{ type: "secret", pattern: /\b(?:sk-[\w-]{20,}|(?:sk|rk|pk)_(?:live|test)_\w{16,}|gh[pousr]_\w{30,}|github_pat_\w{30,}|glpat-[\w-]{20,}|(?:AKIA|ASIA)[0-9A-Z]{16}|AIza[\w-]{35}|xox[abprs]-[\w-]{10,}|hf_\w{30,}|npm_\w{30,})/g },
	{ type: "email", pattern: /[\p{L}\p{N}.!#$%&'*+/=?^_`{|}~-]+@[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?(?:\.[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?)+/gu },
	{ type: "iban", pattern: /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?\b/g, valid: ibanValid },
	{ type: "card", pattern: /(?<![\d.])\d(?:[ -]?\d){12,18}(?![\d])/g, valid: cardValid },
	{ type: "ssn", pattern: /(?<![\d-])(?!000|666|9)\d{3}([- ])(?!00)\d{2}\1(?!0000)\d{4}(?![\d-])/g },
	{ type: "aadhaar", pattern: /(?<![\d+])(?<!\+\d{1,3}[ -])[2-9]\d{3}([ -]?)\d{4}\1\d{4}(?!\d)/g, valid: (m) => verhoeffValid(digitsOf(m)) },
	{ type: "pan", pattern: /\b[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z]\b/g },
	{ type: "ip", pattern: new RegExp(`(?<![\\d.])${OCTET}(?:\\.${OCTET}){3}(?![\\d]|\\.\\d)`, "g") },
	{ type: "ip", pattern: /(?<![\w:])(?:[0-9a-f]{0,4}:){2,7}[0-9a-f]{0,4}(?![\w:])/gi, valid: ipv6Valid },
	{ type: "phone", pattern: /(?<![\w.+/-])(?:\+\d{1,3}[ .-]?)?(?:\(\d{2,5}\)[ .-]?)?\d{2,10}(?:[ .-]\d{2,6}){0,4}(?![\w]|[.-]\d)/g, valid: phoneValid },
	{ type: "postcode", pattern: /\b(?:\d{5}-\d{4}|\d{6}|\d{5}|[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2})\b/g },
];

export interface PiiMatch {
	type: PiiType;
	text: string;
	start: number;
	end: number;
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** `words` are the names and other terms the visitor typed: a program cannot know which words are names. */
export function findPii(input: string, types: ReadonlySet<PiiType>, words: readonly string[] = []): PiiMatch[] {
	const found: PiiMatch[] = [];
	const free = (start: number, end: number) => found.every((m) => end <= m.start || start >= m.end);
	const add = (type: PiiType, pattern: RegExp, valid?: (m: string) => boolean) => {
		for (const m of input.matchAll(pattern)) {
			const text = m[0].replace(/[\s.]+$/, "");
			const start = m.index ?? 0;
			if (text && (!valid || valid(text)) && free(start, start + text.length)) found.push({ type, text, start, end: start + text.length });
		}
	};
	const terms = words.map((w) => w.trim()).filter(Boolean).sort((a, b) => b.length - a.length);
	// Structured values first, so that a name inside an email address does not cut the address in two.
	for (const rule of RULES) if (types.has(rule.type)) add(rule.type, rule.pattern, rule.valid);
	for (const term of terms) add("name", new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(term)}(?![\\p{L}\\p{N}])`, "giu"));
	return found.sort((a, b) => a.start - b.start);
}

export interface Scrubbed {
	text: string;
	/** Placeholder and original, for putting the originals back later. Empty with one fixed mask. */
	key: { placeholder: string; original: string; type: PiiType }[];
	matches: PiiMatch[];
}

/** With `mask` null every distinct value gets its own numbered placeholder, and repeats share it. */
export function scrub(input: string, matches: PiiMatch[], mask: string | null): Scrubbed {
	const key: Scrubbed["key"] = [];
	const numbers = new Map<PiiType, number>();
	const seen = new Map<string, string>();
	let text = "";
	let at = 0;
	for (const m of matches) {
		let label = mask ?? "";
		if (mask === null) {
			const id = `${m.type}:${m.text.toLowerCase()}`;
			label = seen.get(id) ?? "";
			while (!label) {
				const n = (numbers.get(m.type) ?? 0) + 1;
				numbers.set(m.type, n);
				const candidate = `[${m.type.toUpperCase()}_${n}]`;
				if (input.includes(candidate)) continue; // already in the text, so it could not be put back safely
				label = candidate;
				seen.set(id, label);
				key.push({ placeholder: label, original: m.text, type: m.type });
			}
		}
		text += input.slice(at, m.start) + label;
		at = m.end;
	}
	return { text: text + input.slice(at), key, matches };
}

export function restore(text: string, key: Scrubbed["key"]): string {
	return key.reduce((out, { placeholder, original }) => out.split(placeholder).join(original), text);
}

/**
 * Small text helpers shared by the browser-only letter, message and policy
 * builders. They fill in what the visitor typed; nothing here writes prose
 * on its own or contacts a service.
 */

/** Collapse whitespace and trim. */
export function clean(value: string | undefined | null): string {
	return (value ?? "").replace(/\s+/g, " ").trim();
}

/** Drop trailing sentence punctuation so a value can sit inside a sentence. */
export function bare(value: string | undefined | null): string {
	return clean(value).replace(/[\s.;,]+$/u, "");
}

/** End a sentence once, whatever punctuation the visitor typed. */
export function sentence(value: string | undefined | null): string {
	const text = clean(value).replace(/[\s;,]+$/u, "");
	if (!text) return "";
	const first = text.charAt(0).toUpperCase() + text.slice(1);
	return /[.!?…]$/u.test(first) ? first : `${first}.`;
}

/** A visible gap the visitor still has to fill, e.g. [your name]. */
export function gap(what: string): string {
	return `[${what}]`;
}

/** The visitor's value, or a visible gap when it is empty. */
export function orGap(value: string | undefined | null, what: string): string {
	return bare(value) || gap(what);
}

/** Every distinct gap left in a draft, in order. */
export function findGaps(text: string): string[] {
	return [...new Set(text.match(/\[[^\][\n]{2,90}\]/g) ?? [])];
}

/** Split a field on commas, semicolons or new lines; drop blanks and repeats. */
export function splitList(value: string | undefined | null): string[] {
	const seen = new Set<string>();
	const out: string[] = [];
	for (const part of (value ?? "").split(/[,;\n]+/)) {
		const item = bare(part.replace(/^[\s•*–-]+/u, ""));
		const key = item.toLowerCase();
		if (item && !seen.has(key)) {
			seen.add(key);
			out.push(item);
		}
	}
	return out;
}

/** Split a field into lines, keeping commas inside each line. */
export function splitLines(value: string | undefined | null): string[] {
	return (value ?? "")
		.split(/\n+/)
		.map((line) => bare(line.replace(/^[\s•*–-]+/u, "")))
		.filter(Boolean);
}

/** "a", "a and b", "a, b and c". */
export function joinWords(items: string[], word = "and"): string {
	if (items.length < 2) return items[0] ?? "";
	return `${items.slice(0, -1).join(", ")} ${word} ${items[items.length - 1]}`;
}

// Spelled with a vowel but said with a consonant, and the other way round.
const TAKES_A = /^(uni(?!n|m)|use|usu|util|eu|one|ux|ui|u\.?[ks])/i;
const TAKES_AN = /^(hour|honest|honou?r|heir)|^(mba|mbbs|msc|hr|seo|sre|sde|sdet|ml|sap|nlp|sql|rf|fmcg|llb|html|xml|ngo|hvac|mri)\b/i;

/** "a" or "an" for the next word, by how it is said as far as spelling shows it. */
export function article(next: string): "a" | "an" {
	const word = clean(next).split(" ")[0] ?? "";
	if (TAKES_AN.test(word)) return "an";
	if (TAKES_A.test(word)) return "a";
	return /^[aeiou]/i.test(word) ? "an" : "a";
}

const MONTHS = [
	"January", "February", "March", "April", "May", "June",
	"July", "August", "September", "October", "November", "December",
];

/** Parse YYYY-MM-DD strictly as a calendar date (no time zone shift). */
export function parseIsoDate(iso: string): Date | null {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
	if (!m) return null;
	const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
	const date = new Date(Date.UTC(year, month - 1, day));
	if (year < 1900 || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
	return date;
}

export function toIsoDate(date: Date): string {
	return date.toISOString().slice(0, 10);
}

export type DateStyle = "dmy" | "mdy";

/** Month spelled out, so 03/04 can never be read two ways. */
export function longDate(iso: string, style: DateStyle = "dmy"): string {
	const date = parseIsoDate(iso);
	if (!date) return "";
	const day = date.getUTCDate();
	const month = MONTHS[date.getUTCMonth()];
	const year = date.getUTCFullYear();
	return style === "mdy" ? `${month} ${day}, ${year}` : `${day} ${month} ${year}`;
}

/** Whole days from one calendar date to another (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number | null {
	const a = parseIsoDate(from);
	const b = parseIsoDate(to);
	if (!a || !b) return null;
	return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function addDays(iso: string, days: number): string {
	const date = parseIsoDate(iso);
	if (!date) return "";
	date.setUTCDate(date.getUTCDate() + days);
	return toIsoDate(date);
}

/** Join paragraphs with a blank line, skipping empty ones. */
export function paragraphs(...parts: (string | false | null | undefined)[]): string {
	return parts.filter((part): part is string => Boolean(part && part.trim())).join("\n\n");
}

/** Characters as people count them (an emoji is one). */
export function countChars(text: string): number {
	return Array.from(text).length;
}

export function countWords(text: string): number {
	return clean(text) ? clean(text).split(" ").length : 0;
}

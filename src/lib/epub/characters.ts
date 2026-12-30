/**
 * Decides which characters the built-in fonts can draw and names the writing
 * systems they cannot, so that no text turns into garbage without a warning.
 */

/** Characters outside Latin-1 that the standard PDF fonts still have (Windows-1252). */
const WIN_ANSI_EXTRA = new Map<number, number>([
	[0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84], [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87],
	[0x02c6, 0x88], [0x2030, 0x89], [0x0160, 0x8a], [0x2039, 0x8b], [0x0152, 0x8c], [0x017d, 0x8e], [0x2018, 0x91],
	[0x2019, 0x92], [0x201c, 0x93], [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97], [0x02dc, 0x98],
	[0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b], [0x0153, 0x9c], [0x017e, 0x9e], [0x0178, 0x9f],
]);

/** Byte used by the standard PDF fonts, or 0 when they lack the character. */
export function winAnsiByte(codePoint: number): number {
	if ((codePoint >= 0x20 && codePoint <= 0x7e) || (codePoint >= 0xa0 && codePoint <= 0xff)) return codePoint;
	return WIN_ANSI_EXTRA.get(codePoint) ?? 0;
}

const REPLACEMENTS: Record<string, string> = {
	"\u2010": "-", "\u2011": "-", "\u2012": "\u2013", "\u2015": "\u2014", "\u2043": "-",
	"\u02bc": "\u2019", "\u02b9": "\u2032", "\u2002": " ", "\u2003": " ", "\u2004": " ", "\u2005": " ", "\u2006": " ",
	"\u2007": "\u00a0", "\u2008": " ", "\u2009": " ", "\u200a": " ", "\u202f": "\u00a0", "\u205f": " ", "\u3000": " ",
	"\ufb00": "ff", "\ufb01": "fi", "\ufb02": "fl", "\ufb03": "ffi", "\ufb04": "ffl", "\ufb05": "st", "\ufb06": "st",
	"\u2028": " ", "\u2029": " ", "\u27f5": "\u2190", "\u27f6": "\u2192", "\u27f7": "\u2194",
};
const REPLACE = new RegExp(`[${Object.keys(REPLACEMENTS).join("")}]`, "g");
/** Invisible marks: direction controls, joiners, variation selectors, control codes. In Indian scripts the two joiners change the spelling. */
const INVISIBLE = /(?<![\u0900-\u0d7f])[\u200c\u200d]|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2060-\u206f\ufe00-\ufe0f\ufeff]/g;

/** Composes accents and swaps look-alike spaces, hyphens and ligatures for plain ones. */
export function normalizeText(text: string): string {
	return text.normalize("NFC").replace(INVISIBLE, "").replace(REPLACE, (c) => REPLACEMENTS[c]);
}

/** Letter without its accents (for example ắ gives a), or 0 if it has no simpler form. */
export function baseLetter(codePoint: number): number {
	const base = String.fromCodePoint(codePoint).normalize("NFD").codePointAt(0);
	return base === codePoint ? 0 : base;
}

/** Free-standing accents that sit on the letter before them (after composition has failed). */
export function isAccentMark(c: number): boolean {
	return (c >= 0x300 && c <= 0x36f) || (c >= 0x1ab0 && c <= 0x1aff) || (c >= 0x1dc0 && c <= 0x1dff) || (c >= 0x20d0 && c <= 0x20ff) || (c >= 0xfe20 && c <= 0xfe2f);
}

/** Letters of right-to-left scripts have glyphs in some fonts but need reordering that is not done here. */
const RIGHT_TO_LEFT = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;

export function isRightToLeft(codePoint: number): boolean {
	return codePoint <= 0xffff && RIGHT_TO_LEFT.test(String.fromCharCode(codePoint));
}

const SCRIPTS: [string, RegExp][] = [
	["Chinese characters (also used in Japanese and Korean)", /\p{Script=Han}/u],
	["Japanese kana", /[\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\u30fb\u30fc\uff00-\uffef]/u],
	["Korean Hangul", /\p{Script=Hangul}/u],
	["Arabic script (Arabic, Persian, Urdu)", /\p{Script_Extensions=Arabic}/u],
	["Hebrew", /\p{Script=Hebrew}/u],
	["Devanagari (Hindi, Marathi, Nepali, Sanskrit)", /\p{Script=Devanagari}/u],
	["Bengali", /\p{Script=Bengali}/u],
	["Gurmukhi (Punjabi)", /\p{Script=Gurmukhi}/u],
	["Gujarati", /\p{Script=Gujarati}/u],
	["Odia", /\p{Script=Oriya}/u],
	["Tamil", /\p{Script=Tamil}/u],
	["Telugu", /\p{Script=Telugu}/u],
	["Kannada", /\p{Script=Kannada}/u],
	["Malayalam", /\p{Script=Malayalam}/u],
	["Sinhala", /\p{Script=Sinhala}/u],
	["Thai", /\p{Script=Thai}/u],
	["Lao", /\p{Script=Lao}/u],
	["Khmer", /\p{Script=Khmer}/u],
	["Burmese", /\p{Script=Myanmar}/u],
	["Tibetan", /\p{Script=Tibetan}/u],
	["Armenian", /\p{Script=Armenian}/u],
	["Georgian", /\p{Script=Georgian}/u],
	["Ethiopic (Amharic, Tigrinya)", /\p{Script=Ethiopic}/u],
	["rare Greek characters", /\p{Script=Greek}/u],
	["rare Cyrillic letters", /\p{Script=Cyrillic}/u],
	["rare Latin and phonetic letters", /\p{Script=Latin}/u],
	["other alphabets", /\p{L}/u],
	["emoji", /\p{Extended_Pictographic}/u],
];

/** Plain-language group for a character that cannot be drawn. */
export function scriptName(codePoint: number): string {
	const char = String.fromCodePoint(codePoint);
	return SCRIPTS.find(([, pattern]) => pattern.test(char))?.[0] ?? "symbols and combining marks";
}

export interface MissingGroup {
	name: string;
	count: number;
	/** Up to six of the characters, for the message. */
	samples: string;
}

export interface CharacterReport {
	/** Characters in the book, not counting spaces. */
	total: number;
	/** Characters that will print as an empty box. */
	missing: number;
	groups: MissingGroup[];
	/** Accented letters that will print without their accent. */
	simplified: number;
	simplifiedSamples: string;
	/** True when some text needs the embedded font. */
	needsEmbedded: boolean;
	/** Share of characters outside the standard serif font, from 0 to 1. */
	outsideStandard: number;
}

/** Compares the characters of a book with what the embedded font can draw. */
export function reportCharacters(counts: Map<number, number>, canDraw: (codePoint: number) => boolean): CharacterReport {
	const groups = new Map<string, MissingGroup>();
	const report: CharacterReport = { total: 0, missing: 0, groups: [], simplified: 0, simplifiedSamples: "", needsEmbedded: false, outsideStandard: 0 };
	let outside = 0;
	let dandas = 0;
	for (const [codePoint, count] of [...counts].sort((a, b) => b[1] - a[1])) {
		if (codePoint <= 0x20 || codePoint === 0xa0 || codePoint === 0xad || (codePoint >= 0x200b && codePoint <= 0x200d)) continue;
		report.total += count;
		if (winAnsiByte(codePoint)) continue;
		outside += count;
		if (!isRightToLeft(codePoint)) {
			if (canDraw(codePoint)) continue;
			const base = baseLetter(codePoint);
			if (isAccentMark(codePoint) || (base && (winAnsiByte(base) || canDraw(base)))) {
				report.simplified += count;
				if (report.simplifiedSamples.length < 11 && !isAccentMark(codePoint)) report.simplifiedSamples += (report.simplifiedSamples && " ") + String.fromCodePoint(codePoint);
				continue;
			}
		}
		report.missing += count;
		// The danda ends sentences in many Indian scripts; it belongs to whichever one the book uses.
		if (codePoint === 0x964 || codePoint === 0x965) {
			dandas += count;
			continue;
		}
		const name = scriptName(codePoint);
		const group = groups.get(name) ?? { name, count: 0, samples: "" };
		group.count += count;
		if ([...group.samples].length < 6) group.samples += String.fromCodePoint(codePoint);
		groups.set(name, group);
	}
	report.groups = [...groups.values()].sort((a, b) => b.count - a.count);
	if (dandas > 0) {
		if (report.groups.length > 0) report.groups[0].count += dandas;
		else report.groups.push({ name: "Devanagari (Hindi, Marathi, Nepali, Sanskrit)", count: dandas, samples: "\u0964" });
	}
	report.needsEmbedded = outside > 0;
	report.outsideStandard = report.total ? outside / report.total : 0;
	return report;
}

/**
 * Devanagari text helpers for the Hindi typing test: normalisation, grapheme
 * splitting and the keystroke count.
 *
 * Two strings that look the same on screen can hold different code points.
 * NFC settles the nukta letters, and the table below settles the sequences
 * the Unicode Standard lists as "do not use" look-alikes (Table 12-1 and 12-2,
 * machine-readable in https://www.unicode.org/Public/UCD/latest/ucd/DoNotEmit.txt).
 */

const VIRAMA = "\u094D";

/** [sequence that only looks right, the letter it looks like] */
const LOOKALIKES: ReadonlyArray<readonly [string, string]> = [
	["\u0905\u0946", "\u0904"],
	["\u0905\u093E", "\u0906"], // अ + ा → आ
	["\u0930\u094D\u0907", "\u0908"], // र् + इ → ई
	["\u0909\u0941", "\u090A"], // उ + ु → ऊ
	["\u090F\u0945", "\u090D"],
	["\u090F\u0946", "\u090E"],
	["\u090F\u0947", "\u0910"], // ए + े → ऐ
	["\u0905\u0949", "\u0911"],
	["\u0906\u0945", "\u0911"],
	["\u0905\u094A", "\u0912"],
	["\u0906\u0946", "\u0912"],
	["\u0905\u094B", "\u0913"], // अ + ो → ओ
	["\u0906\u0947", "\u0913"], // आ + े → ओ
	["\u0905\u094C", "\u0914"], // अ + ौ → औ
	["\u0906\u0948", "\u0914"], // आ + ै → औ
	// Two-part vowel signs typed as two signs, in either order.
	["\u093E\u0947", "\u094B"], // ा + े → ो
	["\u0947\u093E", "\u094B"],
	["\u093E\u0948", "\u094C"], // ा + ै → ौ
	["\u0948\u093E", "\u094C"],
	["\u093E\u0945", "\u0949"], // ा + ॅ → ॉ
	["\u0945\u093E", "\u0949"],
	["\u0945\u0902", "\u0901"], // ॅ + ं → ँ
	["\u0902\u0945", "\u0901"],
	["\u0964\u0964", "\u0965"], // ।। → ॥
];

/** Zero-width joiners, BOM and soft hyphen: invisible, and some keyboards insert them. */
const INVISIBLE = /[\u200B-\u200D\u2060\uFEFF\u00AD]/g;

/** True when the string holds at least one Devanagari letter. */
export function hasDevanagari(text: string): boolean {
	return /[\u0904-\u0939\u0958-\u0961\u0972-\u097F]/.test(text);
}

/**
 * Reduces text to one form for comparing. Only use the result for comparing;
 * show people the text they typed.
 */
export function normalizeHindi(text: string): string {
	let s = text.normalize("NFC").replace(INVISIBLE, "");
	for (const [from, to] of LOOKALIKES) s = s.split(from).join(to);
	return (
		s
			// Half letter + ा draws the full letter: ख् + ा → ख.
			.replace(/([\u0915-\u0939]\u093C?)\u094D\u093E/g, "$1")
			// 2024 and २०२४ are the same number.
			.replace(/[\u0966-\u096F]/g, (d) => String(d.charCodeAt(0) - 0x0966))
			// A colon right after a letter is drawn like visarga.
			.replace(/([\u0904-\u0939\u093E-\u094C\u0958-\u0961]):/g, "$1\u0903")
			.replace(/[\u2018\u2019\u201A\u2032]/g, "'")
			.replace(/[\u201C\u201D\u201E\u2033]/g, '"')
			.replace(/[\u2010-\u2015\u2212]/g, "-")
			.normalize("NFC")
	);
}

/** Splits on white space and drops empties. A space before a danda is closed up first ("है ।" → "है।"). */
export function splitWords(text: string): string[] {
	return text
		.replace(/\s+([\u0964\u0965])/g, "$1")
		.split(/\s+/)
		.filter(Boolean);
}

const FALLBACK_CLUSTER = /[\s\S][\u0300-\u036F\u0900-\u0903\u093A-\u093C\u093E-\u094F\u0951-\u0957\u0962\u0963\u200C\u200D]*/gu;

/** Regex splitter for browsers without Intl.Segmenter: a base character plus every sign attached to it. */
export function fallbackGraphemes(text: string): string[] {
	return text.match(FALLBACK_CLUSTER) ?? [];
}

type SegmenterCtor = new (
	locale: string,
	options: { granularity: "grapheme" | "word" },
) => { segment(text: string): Iterable<{ segment: string; isWordLike?: boolean }> };

let cachedSegmenter: InstanceType<SegmenterCtor> | null | undefined;

function hindiSegmenter() {
	if (cachedSegmenter === undefined) {
		const Ctor = (Intl as unknown as { Segmenter?: SegmenterCtor }).Segmenter;
		cachedSegmenter = Ctor ? new Ctor("hi", { granularity: "grapheme" }) : null;
	}
	return cachedSegmenter;
}

/**
 * Written units (akshar): क्षे and र्मि stay whole. Browsers disagree on
 * whether a half letter is its own grapheme, so a piece ending in halant is
 * always joined to the letter after it.
 */
export function graphemes(text: string, useSegmenter = true): string[] {
	const segmenter = useSegmenter ? hindiSegmenter() : null;
	const raw = segmenter ? Array.from(segmenter.segment(text), (s) => s.segment) : fallbackGraphemes(text);
	const out: string[] = [];
	for (const piece of raw) {
		const prev = out[out.length - 1];
		if (prev && /\u094D[\u200C\u200D]?$/.test(prev) && /^[\u0904-\u0939\u0958-\u095F]/.test(piece)) {
			out[out.length - 1] = prev + piece;
		} else {
			out.push(piece);
		}
	}
	return out;
}

/**
 * Keystrokes = characters left in the box: letters, matras, halant, marks and
 * spaces. A run of spaces counts once, erased characters do not count and
 * invisible joiners are ignored, as is the dotted circle under a matra that is
 * still waiting for its letter.
 */
export function countKeystrokes(typed: string): number {
	const s = typed.replace(INVISIBLE, "").replace(/\u25CC/g, "").replace(/\s+/g, " ").replace(/^ /, "");
	return Array.from(s).length;
}

/**
 * Whether what has been typed of a word so far can still become that word.
 * A trailing halant is allowed because Remington GAIL reaches ख through ख्.
 */
export function isPrefixOf(partial: string, expected: string): boolean {
	const p = normalizeHindi(partial);
	const e = normalizeHindi(expected);
	if (e.startsWith(p)) return true;
	return p.endsWith(VIRAMA) && e.startsWith(p.slice(0, -1));
}

export interface GraphemeMark {
	text: string;
	ok: boolean;
}

/**
 * Marks the akshar of `text` that also appear, in order, in `other`
 * (longest common subsequence), so a wrong word can show where it went wrong.
 */
export function markGraphemes(text: string, other: string): GraphemeMark[] {
	const a = graphemes(text);
	const an = a.map(normalizeHindi);
	const bn = graphemes(other).map(normalizeHindi);
	const lcs = Array.from({ length: an.length + 1 }, () => new Array<number>(bn.length + 1).fill(0));
	for (let i = an.length - 1; i >= 0; i--) {
		for (let j = bn.length - 1; j >= 0; j--) {
			lcs[i][j] = an[i] === bn[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
		}
	}
	const marks: GraphemeMark[] = [];
	let i = 0;
	let j = 0;
	while (i < an.length) {
		if (j < bn.length && an[i] === bn[j]) {
			marks.push({ text: a[i], ok: true });
			i++;
			j++;
		} else if (j < bn.length && lcs[i][j + 1] >= lcs[i + 1][j]) {
			j++;
		} else {
			marks.push({ text: a[i], ok: false });
			i++;
		}
	}
	return marks;
}

// Width of text set in Arial, from the font's published advance widths, so the
// answer is the same on phones and Linux machines that do not have Arial.

/** Advance widths in thousandths of the font size (Helvetica and Arial share them). */
const WIDTHS: Record<number, string> = {
	191: "'",
	222: "ijl‘’",
	260: "|",
	278: " !,./:;I[\\]ft·",
	333: "-()`r“”",
	334: "{}",
	350: "•",
	355: '"',
	389: "*",
	469: "^",
	500: "Jcksvxyz",
	556: "#$?_0123456789Labdeghnopqu–€£",
	584: "+<=>~",
	611: "FTZ",
	667: "&ABEKPSVXY",
	722: "CDHNRUw",
	737: "©®",
	778: "GOQ",
	833: "Mm",
	889: "%",
	944: "W",
	1000: "—…™",
	1015: "@",
};

const TABLE = new Map<string, number>();
for (const [width, characters] of Object.entries(WIDTHS)) for (const character of characters) TABLE.set(character, Number(width));

/** Base letter for accented Latin, which keeps the width of the plain letter. */
const base = (character: string) => (TABLE.has(character) ? character : character.normalize("NFD")[0]);

export type Measure = (text: string) => number;

/**
 * Width in pixels at the given size. Characters outside the table (Hindi,
 * Chinese, emoji) are passed to `other` as a run, or counted as one em each.
 */
export function arialWidth(text: string, fontSize: number, other?: Measure): number {
	let total = 0;
	let run = "";
	const flush = () => {
		if (run) total += other ? other(run) : [...run].length * fontSize;
		run = "";
	};
	for (const character of text.normalize("NFC")) {
		const width = TABLE.get(base(character));
		if (width === undefined) run += character;
		else {
			flush();
			total += (width * fontSize) / 1000;
		}
	}
	flush();
	return total;
}

interface Segments {
	segment(text: string): Iterable<{ segment: string; isWordLike?: boolean }>;
}
// The project's TypeScript library list predates Intl.Segmenter.
const Segmenter = (Intl as unknown as { Segmenter?: new (locale: undefined, options: { granularity: "grapheme" | "word" }) => Segments }).Segmenter;

/** Null in a browser without Intl.Segmenter. */
export function splitText(text: string, granularity: "grapheme" | "word") {
	return Segmenter ? [...new Segmenter(undefined, { granularity }).segment(text)] : null;
}

const graphemes = (text: string) => splitText(text, "grapheme")?.map((part) => part.segment) ?? Array.from(text);

export interface Fitted {
	text: string;
	width: number;
	cut: boolean;
}

/** Shorten to the last whole word that fits with " ..." after it, the way result pages do. */
export function fitWidth(text: string, limit: number, measure: Measure): Fitted {
	const clean = text.replace(/\s+/g, " ").trim();
	const width = measure(clean);
	if (width <= limit) return { text: clean, width, cut: false };
	const parts = graphemes(clean);
	let low = 0;
	let high = parts.length;
	while (low < high) {
		const middle = Math.ceil((low + high) / 2);
		if (measure(`${parts.slice(0, middle).join("")} ...`) <= limit) low = middle;
		else high = middle - 1;
	}
	let shown = parts.slice(0, low).join("");
	const space = shown.lastIndexOf(" ");
	// Step back to a word end, unless the text is one long run without spaces.
	if (low < parts.length && parts[low] !== " " && space > 0) shown = shown.slice(0, space);
	return { text: `${shown.replace(/[\s,;:|–—-]+$/, "")} ...`, width, cut: true };
}

/**
 * Google publishes no figure ("truncated ... to fit the device width"). These
 * are the limits the Screaming Frog crawler warns at.
 */
export const TITLE_LIMIT = 561;
export const DESCRIPTION_LIMIT = 985;
export const TITLE_SIZE = 20;
export const DESCRIPTION_SIZE = 14;

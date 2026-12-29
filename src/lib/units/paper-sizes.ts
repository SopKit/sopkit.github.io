/**
 * Paper sizes in the unit each standard defines them in. ISO 216 (A and B) and
 * ISO 269 (C envelopes) are whole millimeters. US sizes are inches, so Letter is
 * 8.5 × 11 in and not the rounded 216 × 279 mm printed on packs. JIS B4 and B5
 * are the values in the W3C CSS Paged Media module.
 */

export type PaperUnit = "mm" | "in";

export interface Paper {
	id: string;
	label: string;
	unit: PaperUnit;
	/** Short side. */
	width: number;
	/** Long side. */
	height: number;
}

const iso = (series: "A" | "B" | "C", sizes: [n: number, width: number, height: number][]): Paper[] =>
	sizes.map(([n, width, height]) => ({ id: `${series}${n}`, label: `${series}${n}`, unit: "mm", width, height }));

export const PAPERS: Paper[] = [
	...iso("A", [
		[0, 841, 1189],
		[1, 594, 841],
		[2, 420, 594],
		[3, 297, 420],
		[4, 210, 297],
		[5, 148, 210],
		[6, 105, 148],
		[7, 74, 105],
		[8, 52, 74],
		[9, 37, 52],
		[10, 26, 37],
	]),
	{ id: "letter", label: "US Letter", unit: "in", width: 8.5, height: 11 },
	{ id: "legal", label: "US Legal", unit: "in", width: 8.5, height: 14 },
	{ id: "tabloid", label: "US Tabloid (Ledger)", unit: "in", width: 11, height: 17 },
	{ id: "half-letter", label: "US Half Letter", unit: "in", width: 5.5, height: 8.5 },
	...iso("B", [
		[0, 1000, 1414],
		[1, 707, 1000],
		[2, 500, 707],
		[3, 353, 500],
		[4, 250, 353],
		[5, 176, 250],
		[6, 125, 176],
	]),
	{ id: "jis-b4", label: "JIS B4 (Japan)", unit: "mm", width: 257, height: 364 },
	{ id: "jis-b5", label: "JIS B5 (Japan)", unit: "mm", width: 182, height: 257 },
	...iso("C", [
		[4, 229, 324],
		[5, 162, 229],
		[6, 114, 162],
	]).map((paper) => ({ ...paper, label: `${paper.label} envelope` })),
];

const MM_PER_INCH = 25.4;
/** Removes the last digits of binary noise before a value is rounded for display. */
const clean = (value: number) => Number(value.toPrecision(12));

export const paperById = (id: string): Paper => PAPERS.find((paper) => paper.id === id) ?? PAPERS[4];

export interface Sides {
	width: number;
	height: number;
}

export function sidesIn(paper: Paper, unit: PaperUnit, landscape = false): Sides {
	const factor = paper.unit === unit ? 1 : unit === "in" ? 1 / MM_PER_INCH : MM_PER_INCH;
	const short = clean(paper.width * factor);
	const long = clean(paper.height * factor);
	return landscape ? { width: long, height: short } : { width: short, height: long };
}

/** Whole pixels for a full-bleed page at `dpi`. */
export function pagePixels(paper: Paper, dpi: number, landscape = false): Sides {
	const { width, height } = sidesIn(paper, "in", landscape);
	return { width: Math.round(clean(width * dpi)), height: Math.round(clean(height * dpi)) };
}

export interface FitResult {
	/** Copier setting that puts the whole page on the new paper, in percent. */
	percent: number;
	/** Blank strip left over in each direction, in millimeters. */
	spareWidth: number;
	spareHeight: number;
}

/** Largest scale at which all of `from` still fits on `to`, both held the same way up. */
export function fitOn(from: Paper, to: Paper, landscape = false): FitResult {
	const a = sidesIn(from, "mm", landscape);
	const b = sidesIn(to, "mm", landscape);
	const scale = Math.min(b.width / a.width, b.height / a.height);
	return {
		percent: clean(scale * 100),
		spareWidth: Math.max(0, clean(b.width - a.width * scale)),
		spareHeight: Math.max(0, clean(b.height - a.height * scale)),
	};
}

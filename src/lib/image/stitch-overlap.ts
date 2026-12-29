/**
 * @file src/lib/image/stitch-overlap.ts
 * @description Finds what two scrolling screenshots of the same page have in
 * common: a header or footer that stays in place, and the rows at the end of
 * the first that come back at the start of the second. Pure; tested in
 * tests/unit/screenshot-stitch-vertical.test.ts.
 */

/** Brightness of each row in COLUMNS equal parts, 0 to 255. */
export interface RowMap {
	rows: number;
	cells: Uint8Array;
}

export const COLUMNS = 64;
/** Brightness steps that JPEG compression can add; smaller differences are ignored. */
const NOISE = 2;
/** Row samples for the first, rough pass over every possible overlap. */
const ROUGH_ROWS = 64;
const CANDIDATES = 12;

export function rowMap(pixels: { width: number; height: number; data: Uint8ClampedArray | Uint8Array }): RowMap {
	const { width, height, data } = pixels;
	const cells = new Uint8Array(height * COLUMNS);
	const sums = new Float64Array(COLUMNS);
	const counts = new Uint32Array(COLUMNS);
	const cellOf = Uint8Array.from({ length: width }, (_, x) => Math.floor((x * COLUMNS) / width));
	for (let x = 0; x < width; x++) counts[cellOf[x]]++;
	for (let y = 0, i = 0; y < height; y++) {
		sums.fill(0);
		for (let x = 0; x < width; x++, i += 4) sums[cellOf[x]] += data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
		for (let c = 0; c < COLUMNS; c++) cells[y * COLUMNS + c] = counts[c] ? sums[c] / counts[c] : 0;
	}
	return { rows: height, cells };
}

/** The most common brightness: the page background. */
function background({ cells }: RowMap): number {
	const counts = new Uint32Array(256);
	for (const cell of cells) counts[cell]++;
	let best = 0;
	for (let value = 1; value < 256; value++) if (counts[value] > counts[best]) best = value;
	return best;
}

function ink(map: RowMap, row: number, paper: number): number {
	let sum = 0;
	for (let c = 0, i = row * COLUMNS; c < COLUMNS; c++, i++) sum += Math.max(0, Math.abs(map.cells[i] - paper) - NOISE);
	return sum;
}

/** Rows look the same when at least 80% of their parts do; a clock or battery icon may change. */
function sameRow(a: RowMap, rowA: number, b: RowMap, rowB: number): boolean {
	let changed = 0;
	for (let c = 0, i = rowA * COLUMNS, j = rowB * COLUMNS; c < COLUMNS; c++, i++, j++) {
		if (Math.abs(a.cells[i] - b.cells[j]) > 10) changed++;
	}
	return changed <= COLUMNS * 0.2;
}

/**
 * Rows at the top (or bottom) that did not move between the two captures.
 * The first answer stops at the first row that differs. The second allows
 * some, for a floating bar with a strip of the page showing around it.
 */
function fixedRows(a: RowMap, b: RowMap, fromEnd: boolean, paper: number): number[] {
	const limit = Math.floor(Math.min(a.rows, b.rows) * 0.35);
	const rowOf = (map: RowMap, i: number) => (fromEnd ? map.rows - 1 - i : i);
	let matched = 0;
	let strict = -1;
	let loose = 0;
	for (let i = 0; i < limit; i++) {
		if (sameRow(a, rowOf(a, i), b, rowOf(b, i))) {
			matched++;
			// Blank rows next to a bar belong to the page.
			if (matched >= (i + 1) * 0.85 && ink(a, rowOf(a, i), paper) > 0) loose = i + 1;
		} else if (strict < 0) {
			strict = loose;
		}
	}
	return [...new Set([Math.max(0, strict), loose])];
}

export interface Overlap {
	/** Rows of a header that is repeated in the second capture. */
	header: number;
	/** Rows of a footer that is repeated at the end of the first. */
	footer: number;
	/** Rows of page content that both captures show. 0 means none was found. */
	shared: number;
}

/**
 * Marks that sit in the same place on both screens although the page moved:
 * a floating button, a chat bubble, the bars. They say nothing about the page.
 */
function overlay(a: RowMap, b: RowMap, papers: [number, number]): Uint8Array | null {
	if (a.rows !== b.rows) return null;
	const fixed = new Uint8Array(a.cells.length);
	for (let i = 0; i < fixed.length; i++) {
		if (Math.abs(a.cells[i] - b.cells[i]) <= NOISE + 1 && Math.abs(a.cells[i] - papers[0]) > 8) fixed[i] = 1;
	}
	return fixed;
}

interface Score {
	cost: number;
	ink: number;
}

/** One very dark or bright mark counts no more than this, so it cannot outweigh a page of text. */
const CAP = 40;

interface Pair {
	a: RowMap;
	b: RowMap;
	papers: [number, number];
	fixed: Uint8Array | null;
}

function compare({ a, b, papers, fixed }: Pair, startA: number, startB: number, length: number, step: number): Score {
	let changed = 0;
	let marks = 0;
	for (let row = 0; row < length; row += step) {
		for (let c = 0, i = (startA + row) * COLUMNS, j = (startB + row) * COLUMNS; c < COLUMNS; c++, i++, j++) {
			if (fixed && (fixed[i] || fixed[j])) continue;
			const [left, right] = [a.cells[i], b.cells[j]];
			changed += Math.min(CAP, Math.max(0, Math.abs(left - right) - NOISE));
			marks += Math.min(CAP, Math.max(0, Math.abs(left - papers[0]) - NOISE)) + Math.min(CAP, Math.max(0, Math.abs(right - papers[1]) - NOISE));
		}
	}
	return { cost: (changed * 2) / Math.max(1, marks), ink: (marks * step) / COLUMNS / 2 };
}

/** Both captures must have the same width in pixels. */
export function findOverlap(a: RowMap, b: RowMap): Overlap {
	const none: Overlap = { header: 0, footer: 0, shared: 0 };
	const papers: [number, number] = [background(a), background(b)];
	const pair: Pair = { a, b, papers, fixed: overlay(a, b, papers) };
	const headers = fixedRows(a, b, false, papers[0]);
	const footers = fixedRows(a, b, true, papers[0]);
	const frames = headers.flatMap((header) => footers.map((footer) => ({ header, footer })));
	// The bars can be a coincidence, so the plain page edge is tried too.
	if (!frames.some(({ header, footer }) => header + footer === 0)) frames.push({ header: 0, footer: 0 });
	const found: (Overlap & Score)[] = [];
	for (const { header, footer } of frames) {
		const end = a.rows - footer;
		const longest = Math.min(end - header, b.rows - header - footer);
		const shortest = Math.max(12, Math.round(Math.min(a.rows, b.rows) * 0.01));
		const rough: { shared: number; cost: number }[] = [];
		for (let shared = longest; shared >= shortest; shared--) {
			const { cost, ink: marks } = compare(pair, end - shared, header, shared, Math.max(1, Math.floor(shared / ROUGH_ROWS)));
			if (marks > 0) rough.push({ shared, cost });
		}
		rough.sort((left, right) => left.cost - right.cost || right.shared - left.shared);
		let best: (Overlap & Score) | null = null;
		for (const { shared } of rough.slice(0, CANDIDATES)) {
			const score = compare(pair, end - shared, header, shared, 1);
			// Empty space matches anything, so the shared part has to contain something.
			if (score.ink < 40) continue;
			// A short match is weak evidence and has to be nearly exact.
			if (score.cost > (shared < a.rows * 0.06 ? 0.02 : 0.15)) continue;
			if (!best || score.cost < best.cost - 0.003 || (Math.abs(score.cost - best.cost) <= 0.003 && shared > best.shared)) {
				best = { header, footer, shared, ...score };
			}
		}
		if (best) found.push(best);
	}
	if (found.length === 0) return none;
	// Bars are ignored in the comparison, so the match is as good with them inside. Leave them out when possible.
	const lowest = Math.min(...found.map(({ cost }) => cost));
	const [{ header, footer, shared }] = found
		.filter(({ cost }) => cost <= lowest + 0.02)
		.sort((left, right) => right.header + right.footer - (left.header + left.footer));
	return { header, footer, shared };
}

/** The part of one capture that goes into the long picture. */
export interface Slice {
	index: number;
	top: number;
	height: number;
}

/**
 * Rows of the shared part that come from the first of two captures. The rest
 * comes from the second, where that part is at the top of the screen: buttons
 * float near the bottom, so they stay out of the long picture. The few rows
 * keep the seam clear of a header's shadow.
 */
const seam = (shared: number): number => Math.min(40, Math.floor(shared / 4));

/** `heights` in pixels; `overlaps[i]` belongs to captures i and i + 1. */
export function planStitch(heights: number[], overlaps: Overlap[]): Slice[] {
	return heights.map((height, index) => {
		const before = index > 0 ? overlaps[index - 1] : null;
		const after = index < overlaps.length ? overlaps[index] : null;
		const top = before?.shared ? before.header + seam(before.shared) : 0;
		const bottom = height - (after?.shared ? after.footer + after.shared - seam(after.shared) : 0);
		return { index, top, height: Math.max(0, bottom - top) };
	});
}

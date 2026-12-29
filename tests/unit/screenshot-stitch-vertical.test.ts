import { describe, expect, test } from "bun:test";
import { findOverlap, planStitch, rowMap, type RowMap } from "@/lib/image/stitch-overlap";

const WIDTH = 256;

/** Small repeatable generator, so the test page is the same on every run. */
function random(seed: number) {
	let state = seed;
	return () => {
		state = (state * 1103515245 + 12345) % 2147483648;
		return state / 2147483648;
	};
}

type Row = number[];
const flat = (value: number): Row => new Array<number>(WIDTH).fill(value);

/** A white page with lines of "text": dark blocks of random length every 30 rows. */
function page(rows: number, seed = 1): Row[] {
	const next = random(seed);
	const out: Row[] = [];
	while (out.length < rows) {
		const line = flat(255);
		for (let x = 10; x < 200; x++) if (next() > 0.45) line[x] = 40;
		for (let i = 0; i < 14; i++) out.push(i % 5 === 4 ? flat(255) : line);
		for (let i = 0; i < 16; i++) out.push(flat(255));
	}
	return out.slice(0, rows);
}

function toMap(rows: Row[], noise = 0): RowMap {
	const next = random(99);
	const data = new Uint8ClampedArray(rows.length * WIDTH * 4);
	rows.forEach((row, y) =>
		row.forEach((value, x) => {
			const at = (y * WIDTH + x) * 4;
			const shifted = value + (next() - 0.5) * noise;
			data[at] = shifted;
			data[at + 1] = shifted;
			data[at + 2] = shifted;
			data[at + 3] = 255;
		}),
	);
	return rowMap({ width: WIDTH, height: rows.length, data });
}

const header = (clock: number): Row[] =>
	Array.from({ length: 50 }, (_, y) => {
		const row = flat(90);
		if (y > 10 && y < 24) for (let x = 12; x < 40; x++) row[x] = (x * clock) % 7 > 3 ? 250 : 90;
		return row;
	});

describe("findOverlap", () => {
	const content = page(2000);

	test("finds the rows two plain captures share", () => {
		expect(findOverlap(toMap(content.slice(0, 700)), toMap(content.slice(500, 1200))).shared).toBe(200);
		expect(findOverlap(toMap(content.slice(0, 700)), toMap(content.slice(90, 790))).shared).toBe(610);
	});

	test("leaves a fixed header and footer out, even when the clock changes", () => {
		const footer = Array.from({ length: 40 }, (_, y) => flat(y < 2 ? 180 : 230));
		const first = [...header(1), ...content.slice(0, 600), ...footer];
		const second = [...header(3), ...content.slice(450, 1050), ...footer];
		const found = findOverlap(toMap(first), toMap(second));
		const slices = planStitch([first.length, second.length], [found]);
		// Header 50 + page rows 0 to 1050 + footer 40, wherever exactly the seam lies.
		expect(slices.reduce((sum, slice) => sum + slice.height, 0)).toBe(1140);
		expect(found).toEqual({ header: 50, footer: 40, shared: 150 });
	});

	test("sees a floating bar at the bottom, with a strip of the page below it", () => {
		const bar = (rows: Row[]): Row[] =>
			rows.map((row, y) => {
				const fromEnd = rows.length - 1 - y;
				if (fromEnd < 12 || fromEnd > 120) return row;
				return row.map((value, x) => (x < 14 || x > 242 ? value : (x * 7 + fromEnd) % 23 < 6 ? 60 : 235));
			});
		const first = bar(content.slice(0, 700));
		const second = bar(content.slice(450, 1150));
		const found = findOverlap(toMap(first), toMap(second));
		expect(found.footer).toBeGreaterThanOrEqual(120);
		expect(found.header + found.shared + found.footer).toBe(250);
	});

	test("ignores a round button that floats over the text", () => {
		const button = (rows: Row[]): Row[] =>
			rows.map((row, y) => {
				const fromEnd = rows.length - 1 - y;
				return fromEnd < 40 || fromEnd > 90 ? row : row.map((value, x) => (x > 170 && x < 230 ? 20 : value));
			});
		const found = findOverlap(toMap(button(content.slice(0, 700))), toMap(button(content.slice(420, 1120))));
		expect(found.header + found.shared + found.footer).toBe(280);
	});

	test("copes with JPEG-like noise", () => {
		expect(findOverlap(toMap(content.slice(0, 700), 6), toMap(content.slice(480, 1180), 6)).shared).toBe(220);
	});

	test("reports nothing for captures without a common part", () => {
		expect(findOverlap(toMap(page(600, 1)), toMap(page(600, 77))).shared).toBe(0);
	});

	test("blank pages are not treated as an overlap", () => {
		const blank = Array.from({ length: 300 }, () => flat(255));
		expect(findOverlap(toMap(blank), toMap(blank)).shared).toBe(0);
	});
});

describe("planStitch", () => {
	test("keeps the first header, the last footer and each row once", () => {
		const slices = planStitch([1000, 1000, 1000], [
			{ header: 100, footer: 50, shared: 200 },
			{ header: 0, footer: 0, shared: 0 },
		]);
		// 40 of the 200 shared rows come from the first capture and 160 from the second.
		expect(slices).toEqual([
			{ index: 0, top: 0, height: 790 },
			{ index: 1, top: 140, height: 860 },
			{ index: 2, top: 0, height: 1000 },
		]);
	});
});

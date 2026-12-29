import { describe, expect, test } from "bun:test";
import { countShapes, dropEdgeColors, hardenAlpha, tidySvg, tracePalette } from "@/lib/image/trace";

/** A picture from rows of letters, so each case can be read off the page. */
function picture(rows: string[], key: Record<string, number[]>) {
	return { data: new Uint8ClampedArray(rows.flatMap((row) => [...row].flatMap((letter) => key[letter]))), width: rows[0].length };
}

const WHITE = [255, 255, 255, 255];
const BLACK = [0, 0, 0, 255];
const GREY = [128, 128, 128, 255];

describe("hardenAlpha", () => {
	test("keeps an empty background out of the colours", () => {
		const data = new Uint8ClampedArray([90, 90, 90, 0, 40, 110, 60, 255, 200, 0, 0, 127, 200, 0, 0, 128]);
		const { solid, empty } = hardenAlpha(data);
		expect(empty).toBe(2);
		expect([...solid]).toEqual([40, 110, 60, 255, 200, 0, 0, 255]);
		expect([...data]).toEqual([0, 0, 0, 0, 40, 110, 60, 255, 0, 0, 0, 0, 200, 0, 0, 255]);
	});

	test("adds an empty palette entry only when it is needed", () => {
		expect(tracePalette([[1, 2, 3]], false)).toEqual([{ r: 1, g: 2, b: 3, a: 255 }]);
		expect(tracePalette([[1, 2, 3]], true).at(-1)).toEqual({ r: 0, g: 0, b: 0, a: 0 });
	});
});

describe("dropEdgeColors", () => {
	const colors = [[255, 255, 255], [128, 128, 128], [0, 0, 0]];

	test("drops the grey of a smoothed edge between black and white", () => {
		const { data, width } = picture(Array(6).fill("wwwwgbbbb"), { w: WHITE, g: GREY, b: BLACK });
		expect(dropEdgeColors(data, width, colors)).toEqual([[255, 255, 255], [0, 0, 0]]);
	});

	test("keeps grey when it fills an area", () => {
		const { data, width } = picture(Array(6).fill("wwwwggggbbbb"), { w: WHITE, g: GREY, b: BLACK });
		expect(dropEdgeColors(data, width, colors)).toHaveLength(3);
	});

	test("keeps a one-pixel line that is not a blend of anything", () => {
		const { data, width } = picture(["wwwww", "wwwww", "bbbbb", "wwwww", "wwwww"], { w: WHITE, b: BLACK });
		expect(dropEdgeColors(data, width, [[255, 255, 255], [0, 0, 0]])).toHaveLength(2);
	});

	test("keeps every colour when nothing fills an area", () => {
		const { data, width } = picture(["wb", "bw"], { w: WHITE, b: BLACK });
		expect(dropEdgeColors(data, width, [[255, 255, 255], [0, 0, 0]])).toHaveLength(2);
	});
});

test("tidySvg removes invisible shapes and sets a size", () => {
	const raw = '<svg viewBox="0 0 4 2" desc="Created with x" ><path fill="rgb(0,0,0)" stroke="rgb(0,0,0)" stroke-width="0" opacity="0" d="M 0 0 Z " /><path fill="rgb(9,9,9)" stroke="rgb(9,9,9)" stroke-width="0" opacity="1" d="M 1 1 Z " /></svg>';
	const svg = tidySvg(raw, 4, 2);
	expect(svg).toBe('<svg width="4" height="2" viewBox="0 0 4 2" ><path fill="rgb(9,9,9)" stroke="rgb(9,9,9)" stroke-width="0" d="M 1 1 Z " /></svg>');
	expect(countShapes(svg)).toEqual({ shapes: 1, colors: 1 });
});

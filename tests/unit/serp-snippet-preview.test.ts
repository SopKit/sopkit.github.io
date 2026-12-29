import { describe, expect, test } from "bun:test";
import { arialWidth, DESCRIPTION_LIMIT, fitWidth, TITLE_LIMIT } from "@/lib/seo-tools/text-width";

// Arial advance widths from the font's own hmtx table, in 1/2048 em:
// A 1366, i 455, W 1933, space 569, e 1139.
const UNITS = 2048;

describe("serp-snippet-preview widths", () => {
	test("letters use the widths stored in the Arial font file", () => {
		expect(arialWidth("A", 20)).toBeCloseTo((1366 / UNITS) * 20, 1);
		expect(arialWidth("i", 20)).toBeCloseTo((455 / UNITS) * 20, 1);
		expect(arialWidth("W", 20)).toBeCloseTo((1933 / UNITS) * 20, 1);
		expect(arialWidth(" ", 14)).toBeCloseTo((569 / UNITS) * 14, 1);
		expect(arialWidth("e", 14)).toBeCloseTo((1139 / UNITS) * 14, 1);
	});
	test("60 narrow letters fit where 60 wide ones do not", () => {
		const measure = (text: string) => arialWidth(text, 20);
		expect(fitWidth("i".repeat(60), TITLE_LIMIT, measure).cut).toBe(false);
		expect(fitWidth("W".repeat(60), TITLE_LIMIT, measure).cut).toBe(true);
	});
	test("a cut title ends with an ellipsis and stays inside the limit", () => {
		const measure = (text: string) => arialWidth(text, 20);
		const long = "Sourdough Bread for Beginners: Times, Weights and Oven Settings | Example Bakery";
		const result = fitWidth(long, TITLE_LIMIT, measure);
		expect(result.cut).toBe(true);
		expect(result.text.length).toBeLessThan(long.length);
		expect(/(?:…|\.\.\.)$/.test(result.text)).toBe(true);
		expect(measure(result.text)).toBeLessThanOrEqual(TITLE_LIMIT);
	});
	test("defaults are the Screaming Frog warning widths", () => {
		expect([TITLE_LIMIT, DESCRIPTION_LIMIT]).toEqual([561, 985]);
	});
});

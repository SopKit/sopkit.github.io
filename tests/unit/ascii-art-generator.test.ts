import { describe, expect, test } from "bun:test";
import { ASCII_SETS, asciiRows, samplePixels, toAscii } from "@/lib/image/ascii-art";

/** One row: black, mid grey, white, fully transparent. */
const row = [0, 0, 0, 255, 128, 128, 128, 255, 255, 255, 255, 255, 0, 0, 0, 0];

describe("ascii-art-generator", () => {
	test("dark parts get ink on a light page and stay empty on a dark page", () => {
		expect(toAscii([...row, ...row], 4, { set: "standard", page: "light", contrast: 1 })).toBe("@=\n@=");
		expect(toAscii(row, 4, { set: "standard", page: "dark", contrast: 1 })).toBe(" +@");
	});
	test("the negative swaps them and leaves transparent parts alone", () => {
		expect(toAscii(row, 4, { set: "blocks", page: "light", contrast: 1, isInverted: true })).toBe(" ▒█");
	});
	test("contrast pushes greys to the ends", () => {
		const greys = [100, 100, 100, 255, 160, 160, 160, 255];
		expect(toAscii(greys, 2, { set: "standard", page: "light", contrast: 3 })).toBe("#.");
	});
	test("every set runs from ink to an empty space", () => {
		for (const { ramp } of ASCII_SETS) {
			expect([...ramp].at(-1)).toBe(" ");
			expect(new Set(ramp).size).toBe([...ramp].length);
		}
	});
	test("rows keep the shape of the picture", () => {
		expect(asciiRows(1000, 1000, 100)).toBe(55);
		expect(asciiRows(2000, 1, 20)).toBe(1);
		expect(samplePixels(40)).toHaveLength(40 * 22 * 4);
	});
});

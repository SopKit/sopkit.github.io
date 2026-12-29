import { describe, expect, it } from "bun:test";
import { hslToRgb, randomColor, rgbToHsl, textOn, toHex, toHslText, toRgbText, type Rgb } from "@/lib/random/colors";
import type { FillWords } from "@/lib/random/secure-int";

const always = (draw: number): FillWords => (words) => {
	words[0] = 0;
	words[1] = draw;
};

describe("random colours", () => {
	it("reaches both ends of the 24-bit range", () => {
		expect(toHex(randomColor("any", always(0)))).toBe("#000000");
		expect(toHex(randomColor("any", always(0xffffff)))).toBe("#ffffff");
		expect(toHex(randomColor("any", always(0x2e4be8)))).toBe("#2e4be8");
	});
	it("matches named CSS colours", () => {
		const named: [string, Rgb, string][] = [
			["tomato", [255, 99, 71], "hsl(9, 100%, 64%)"],
			["teal", [0, 128, 128], "hsl(180, 100%, 25%)"],
			["rebeccapurple", [102, 51, 153], "hsl(270, 50%, 40%)"],
			["white", [255, 255, 255], "hsl(0, 0%, 100%)"],
		];
		for (const [, rgb, hsl] of named) expect(toHslText(rgb)).toBe(hsl);
		expect(hslToRgb(270, 50, 40)).toEqual([102, 51, 153]);
		expect(toRgbText([1, 2, 3])).toBe("rgb(1, 2, 3)");
	});
	it("stays inside the chosen mood", () => {
		for (let i = 0; i < 300; i++) {
			expect(rgbToHsl(randomColor("pastel"))[2]).toBeGreaterThanOrEqual(79);
			expect(rgbToHsl(randomColor("dark"))[2]).toBeLessThanOrEqual(27);
		}
	});
	it("picks readable text with WCAG ratios", () => {
		expect(textOn([255, 255, 255])).toMatchObject({ name: "black", ratio: 21 });
		expect(textOn([0, 0, 0])).toMatchObject({ name: "white", ratio: 21 });
		expect(textOn([119, 119, 119]).ratio).toBeGreaterThan(4.5); // #777: 4.48 on white, 4.69 on black
	});
});

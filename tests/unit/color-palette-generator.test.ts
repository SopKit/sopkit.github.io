import { describe, expect, test } from "bun:test";
import { cleanHex, hexToHsl, hslToHex, makePalette, writePalette } from "@/lib/css/palette";

const hexes = (hex: string, harmony: Parameters<typeof makePalette>[1]) => makePalette(hex, harmony).map((item) => item.hex);

describe("color palette generator", () => {
	test("the start color is never changed", () => {
		for (const harmony of ["analogous", "complementary", "split", "triadic", "tetradic"] as const) {
			expect(hexes("#6366f1", harmony)).toContain("#6366f1");
		}
	});

	test("schemes of pure red are the known hues", () => {
		expect(hexes("#ff0000", "complementary")).toEqual(["#ff0000", "#00ffff"]);
		expect(hexes("#ff0000", "triadic")).toEqual(["#ff0000", "#00ff00", "#0000ff"]);
		expect(hexes("#ff0000", "tetradic")).toEqual(["#ff0000", "#80ff00", "#00ffff", "#8000ff"]);
		expect(hexes("#ff0000", "analogous")).toEqual(["#ff0080", "#ff0000", "#ff8000"]);
		expect(hexes("#ff0000", "split")).toEqual(["#ff0000", "#00ff80", "#0080ff"]);
	});

	test("HEX to HSL and back is exact for every tested color", () => {
		for (let n = 0; n < 0xffffff; n += 65521) {
			const hex = `#${n.toString(16).padStart(6, "0")}`;
			expect(hslToHex(...hexToHsl(hex))).toBe(hex);
		}
	});

	test("incomplete codes are not colors", () => {
		expect(cleanHex("#63")).toBeNull();
		expect(cleanHex("6366F1")).toBe("#6366f1");
		expect(cleanHex("#fA0")).toBe("#ffaa00");
	});

	test("output formats", () => {
		const palette = makePalette("#ff0000", "complementary");
		expect(writePalette(palette, "css")).toBe(":root {\n  --color-1: #ff0000;\n  --color-2: #00ffff;\n}");
		expect(writePalette(palette, "scss")).toBe("$color-1: #ff0000;\n$color-2: #00ffff;");
		expect(writePalette(palette, "tailwind")).toBe("@theme {\n  --color-palette-1: #ff0000;\n  --color-palette-2: #00ffff;\n}");
		expect(JSON.parse(writePalette(palette, "json"))).toEqual({ "color-1": "#ff0000", "color-2": "#00ffff" });
		expect(writePalette(palette, "list")).toBe("#ff0000, #00ffff");
	});
});

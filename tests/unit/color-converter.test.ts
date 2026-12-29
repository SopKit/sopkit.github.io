import { describe, expect, test } from "bun:test";
import { colorFormats, fitsSrgb, readColor, toHex } from "@/lib/css/color-formats";

const values = (input: string) => {
	const color = readColor(input);
	if (!color) throw new Error(`not read: ${input}`);
	return Object.fromEntries(colorFormats(color).map((item) => [item.id, item.value]));
};
const numbers = (text: string) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
const near = (text: string, wanted: number[], tolerance: number) =>
	numbers(text).forEach((part, index) => {
		expect(Math.abs(part - wanted[index])).toBeLessThan(tolerance);
	});

// Sample values printed in CSS Color 4 for lab(), lch(), oklab() and oklch(). Each row is one color.
const SPEC = [
	{ lab: [29.2345, 39.3825, 20.0664], lch: [29.2345, 44.2, 27], oklab: [40.101, 0.1147, 0.0453], oklch: [40.101, 0.12332, 21.555] },
	{ lab: [52.2345, 40.1645, 59.9971], lch: [52.2345, 72.2, 56.2], oklab: [59.686, 0.1009, 0.1192], oklch: [59.686, 0.15619, 49.7694] },
	{ lab: [60.2345, -5.3654, 58.956], lch: [60.2345, 59.2, 95.2], oklab: [65.125, -0.032, 0.1274], oklch: [65.125, 0.13138, 104.097] },
	{ lab: [62.2345, -34.9638, 47.7721], lch: [62.2345, 59.2, 126.2], oklab: [66.016, -0.1084, 0.1114], oklch: [66.016, 0.15546, 134.231] },
	{ lab: [67.5345, -8.6911, -41.6019], lch: [67.5345, 42.5, 258.2], oklab: [72.322, -0.0465, -0.115], oklch: [72.322, 0.12403, 247.996] },
];

describe("color converter", () => {
	test("sample values of CSS Color 4 agree with each other", () => {
		for (const row of SPEC) {
			const made = values(`lab(${row.lab.join(" ")})`);
			near(made.lch, row.lch, 0.002);
			near(made.oklab, row.oklab, 0.02);
			near(made.oklch, row.oklch, 0.03);
			near(values(`oklch(${row.oklch[0]}% ${row.oklch[1]} ${row.oklch[2]})`).lab, row.lab, 0.05);
		}
	});

	test("the example of section 2: lch(51.2345% 21.2 130) is lab(51.2345% -13.6271 16.2401)", () => {
		expect(values("lch(51.2345% 21.2 130)").lab).toBe("lab(51.2345% -13.6271 16.2401)");
	});

	test("rebeccapurple in the classic notations", () => {
		const made = values("rebeccapurple");
		expect(made.hex).toBe("#663399");
		expect(made.rgb).toBe("rgb(102 51 153)");
		expect(made.hsl).toBe("hsl(270 50% 40%)");
		expect(made.hwb).toBe("hwb(270 20% 40%)");
		expect(made.hsv).toBe("270°, 66.7%, 60%");
		expect(made.cmyk).toBe("33%, 67%, 0%, 40%");
	});

	test("lime has the hue of the specification: 120 in HSL and HWB, 134.39 in LCH", () => {
		const made = values("lime");
		expect(made.hsl).toBe("hsl(120 100% 50%)");
		expect(made.hwb).toBe("hwb(120 0% 0%)");
		expect(Math.abs(numbers(made.lch)[2] - 134.39)).toBeLessThan(0.01);
	});

	test("greys have no hue", () => {
		const made = values("#808080");
		expect(made.hsl).toBe("hsl(0 0% 50.2%)");
		expect(made.lch).toMatch(/ 0\)$/);
		expect(made.oklch).toMatch(/ 0\)$/);
		expect(values("#000").cmyk).toBe("0%, 0%, 0%, 100%");
	});

	test("input without a #, bare RGB numbers, HSV and transparency", () => {
		expect(values("ffd84d").hex).toBe("#ffd84d");
		expect(values("255, 216, 77").hex).toBe("#ffd84d");
		expect(values("hsv(120 100% 50%)").hex).toBe("#008000");
		expect(values("rgb(255 0 0 / 50%)").hex).toBe("#ff000080");
		expect(values("#ff000080").rgb).toBe("rgb(255 0 0 / 0.502)");
		for (const wrong of ["", "#12", "notacolor", "300, 0, 0"]) expect(readColor(wrong)).toBeNull();
	});

	test("a color outside sRGB is reported and mapped", () => {
		const wide = readColor("color(display-p3 0 1 0)");
		if (!wide) throw new Error("not read");
		expect(fitsSrgb(wide)).toBe(false);
		expect(toHex(wide)).toMatch(/^#[\da-f]{6}$/);
		for (const inside of ["#ffd84d", "#fff", "#0000ff"]) {
			const color = readColor(inside);
			expect(color && fitsSrgb(color)).toBe(true);
		}
	});
});

import { describe, expect, test } from "bun:test";
import { contrastRatio, layer, luminance, nearestPassing, type Rgb, ratioText } from "@/lib/css/contrast";

const rgb = (hex: string) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)) as unknown as Rgb;
const ratio = (a: string, b: string) => ratioText(contrastRatio(rgb(a), rgb(b)));

describe("contrast checker", () => {
	test("published ratios", () => {
		expect(ratio("#000000", "#ffffff")).toBe("21.00");
		// The lightest grey that passes AA on white, and the next one that does not.
		expect(ratio("#767676", "#ffffff")).toBe("4.54");
		expect(contrastRatio(rgb("#777777"), rgb("#ffffff"))).toBeCloseTo(4.48, 2);
		expect(ratio("#0000ff", "#ffffff")).toBe("8.59");
		expect(contrastRatio(rgb("#ff0000"), rgb("#ffffff"))).toBeCloseTo(4.0, 2);
		expect(ratio("#ffffff", "#ffffff")).toBe("1.00");
	});

	test("luminance of the primaries is the weight in the WCAG formula", () => {
		expect(luminance(rgb("#ff0000"))).toBeCloseTo(0.2126, 10);
		expect(luminance(rgb("#00ff00"))).toBeCloseTo(0.7152, 10);
		expect(luminance(rgb("#0000ff"))).toBeCloseTo(0.0722, 10);
	});

	test("a ratio just under the limit does not read as the limit", () => {
		expect(ratioText(4.4999)).toBe("4.49");
		expect(ratioText(4.5)).toBe("4.50");
		expect(ratioText(7)).toBe("7.00");
	});

	test("half transparent black on white is mid grey", () => {
		expect([...layer(rgb("#000000"), 0.5, rgb("#ffffff"))]).toEqual([128, 128, 128]);
	});

	test("the suggested color reaches the target", () => {
		for (const [text, back, target] of [
			["#8a8a8a", "#ffffff", 4.5],
			["#ff6600", "#ffffff", 4.5],
			["#3b82f6", "#111827", 7],
			["#777777", "#808080", 4.5],
		] as const) {
			const found = nearestPassing(rgb(text), rgb(back), target);
			expect(found).not.toBeNull();
			expect(contrastRatio(rgb(found ?? "#000000"), rgb(back))).toBeGreaterThanOrEqual(target);
		}
		expect(nearestPassing(rgb("#808080"), rgb("#808080"), 7)).toBeNull();
		expect(nearestPassing(rgb("#000000"), rgb("#ffffff"), 4.5)).toBe("#000000");
	});
});

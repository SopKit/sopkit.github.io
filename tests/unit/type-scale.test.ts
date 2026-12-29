import { describe, expect, test } from "bun:test";
import { design } from "../../src/lib/engines/design.js";

const engines = design as unknown as Record<string, { run: (values: Record<string, unknown>) => { name: string; text: string }[] }>;
const base = { base: 16, root: 16, smaller: 2, larger: 5, unit: "rem", ratio: "Major third · 1.250", custom: 1.3 };

describe("type scale", () => {
	test("each step multiplies the size by the ratio", () => {
		const css = engines["type-scale"].run(base)[0].text;
		// 16 × 1.25ⁿ = 10.24, 12.8, 16, 20, 25, 31.25, 39.0625, 48.828125 px.
		expect(css.match(/[\d.]+(?=rem)/g)).toEqual(["0.64", "0.8", "1", "1.25", "1.5625", "1.9531", "2.4414", "3.0518"]);
	});
	test("a custom ratio replaces the named one", () => {
		const css = engines["type-scale"].run({ ...base, ratio: "Custom", custom: 1.5, unit: "px", smaller: 0, larger: 2 })[0].text;
		expect(css).toContain("--type-lg2: 36px;");
	});
});

describe("viewport units", () => {
	const convert = (value: number, from: string) => engines["viewport-calculator"].run({ value, from, width: 1440, height: 900 })[0].text.split("\n");
	test("pixels to viewport units", () => {
		expect(convert(24, "px")).toEqual(["24px", "1.6667vw", "2.6667vh", "2.6667vmin", "1.6667vmax"]);
	});
	test("viewport units to pixels", () => {
		expect(convert(5, "vw")[0]).toBe("72px");
		expect(convert(10, "vmin")[0]).toBe("90px");
	});
});

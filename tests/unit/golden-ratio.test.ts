import { describe, expect, test } from "bun:test";
import { design } from "@/lib/engines/design.js";

const tool = design["golden-ratio"] as { run: (values: Record<string, unknown>) => { name: string; text: string }[] };
const text = (known: string, length: number) => tool.run({ known, length, count: 8 })[0].text;

describe("golden ratio calculator", () => {
	test("splits a whole length", () => {
		// 800 / 1.6180339887 = 494.427
		expect(text("Whole length", 800)).toContain("Longer part: 494.427\nShorter part: 305.573");
	});

	test("works back from one part", () => {
		expect(text("Longer part", 100)).toContain("Whole: 161.803\nLonger part: 100\nShorter part: 61.803");
		expect(text("Shorter part", 100)).toContain("Whole: 261.803\nLonger part: 161.803\nShorter part: 100");
	});

	test("the series falls like the Fibonacci numbers", () => {
		const series = tool.run({ known: "Whole length", length: 987, count: 6 })[2].text.split("\n").map(Number);
		[987, 610, 377, 233, 144, 89].forEach((wanted, index) => {
			expect(Math.abs(series[index] - wanted)).toBeLessThan(0.05);
		});
	});

	test("refuses zero and text", () => {
		expect(() => text("Whole length", 0)).toThrow();
		expect(() => text("Whole length", Number.NaN)).toThrow();
	});
});

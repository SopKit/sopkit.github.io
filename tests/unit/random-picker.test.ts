import { describe, expect, it } from "bun:test";
import { drawSeveral, easeOut, planSpin, sliceAt, sliceColour, withoutEntry } from "@/lib/random/wheel";
import type { FillWords } from "@/lib/random/secure-int";

/** Repeatable words, so the statistics below cannot fail by bad luck. */
function seeded(seed: number): FillWords {
	let a = seed;
	return (words) => {
		for (let i = 0; i < words.length; i++) {
			a = (a + 0x6d2b79f5) | 0;
			let t = Math.imul(a ^ (a >>> 15), 1 | a);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			words[i] = (t ^ (t >>> 14)) >>> 0;
		}
	};
}

describe("wheel", () => {
	it("reads the slice under a pointer at three o'clock", () => {
		expect(sliceAt(0, 4)).toBe(0);
		// A quarter turn clockwise brings the last quarter to the pointer.
		expect(sliceAt(45, 4)).toBe(3);
		expect(sliceAt(-45, 4)).toBe(0);
		expect(sliceAt(-135, 4)).toBe(1);
		expect(sliceAt(360 * 7 - 135, 4)).toBe(1);
	});
	it("always stops on the winner it drew, whatever the size and the starting angle", () => {
		const fill = seeded(7);
		for (const n of [2, 3, 7, 8, 9, 64, 499, 500]) {
			let from = 0;
			for (let k = 0; k < 400; k++) {
				const { winner, rotation } = planSpin(n, from, 5, fill);
				expect(sliceAt(rotation, n)).toBe(winner);
				expect(rotation - from).toBeGreaterThanOrEqual(1800);
				expect(rotation - from).toBeLessThan(2160);
				from = rotation % 360;
			}
		}
	});
	it("gives each of 7 names an equal share", () => {
		const fill = seeded(42);
		const seen = new Array(7).fill(0);
		for (let k = 0; k < 70_000; k++) seen[planSpin(7, 0, 1, fill).winner]++;
		// Standard deviation is about 93; four of them either side.
		for (const n of seen) expect(Math.abs(n - 10_000)).toBeLessThan(375);
	});
	it("slows down to a stop", () => {
		expect(easeOut(0)).toBe(0);
		expect(easeOut(1)).toBe(1);
		expect(easeOut(0.5)).toBeGreaterThan(0.9);
	});
	it("never gives two neighbours one colour", () => {
		for (let n = 2; n <= 60; n++) for (let i = 0; i < n; i++) expect(sliceColour(i, n, 8)).not.toBe(sliceColour((i + 1) % n, n, 8));
	});
});

describe("list", () => {
	it("removes one entry and keeps the other lines", () => {
		expect(withoutEntry("Ann\n\nBen\nAnn\n", 0)).toBe("\nBen\nAnn\n");
		expect(withoutEntry("Ann\n\nBen\nAnn", 2)).toBe("Ann\n\nBen");
	});
	it("draws several without repeats and explains what it cannot do", () => {
		const names = Array.from({ length: 30 }, (_, i) => `n${i}`);
		const result = drawSeveral(names, "30", seeded(1));
		expect("drawn" in result && new Set(result.drawn).size).toBe(30);
		expect(drawSeveral(names, "31")).toEqual({ error: "You asked for 31 but the list has 30." });
		for (const bad of ["0", "-1", "2.5", "", "abc"]) expect("error" in drawSeveral(names, bad)).toBe(true);
		expect("error" in drawSeveral([], "1")).toBe(true);
	});
});

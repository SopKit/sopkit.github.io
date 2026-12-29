import { describe, expect, it } from "bun:test";
import { weightedGrade } from "@/lib/calculators/weighted-grade";

describe("weighted grade", () => {
	it("averages by weight", () => {
		// 92x25 + 86x25 + 94x50 = 9150; / 100 = 91.5.
		expect(weightedGrade([{ weight: 25, score: 92 }, { weight: 25, score: 86 }, { weight: 50, score: 94 }])?.grade).toBe(91.5);
	});
	it("treats weights as relative", () => {
		const a = weightedGrade([{ weight: 20, score: 80 }, { weight: 30, score: 90 }])?.grade;
		expect(weightedGrade([{ weight: 2, score: 80 }, { weight: 3, score: 90 }])?.grade).toBeCloseTo(a as number, 10);
	});
	it("leaves ungraded work out and shows the possible range", () => {
		// 92x20 + 84x15 + 76x25 + 95x15 = 6425 over 75 graded; 64.25 to 89.25 for the course.
		const r = weightedGrade([{ weight: 20, score: 92 }, { weight: 15, score: 84 }, { weight: 25, score: 76 }, { weight: 15, score: 95 }, { weight: 25, score: null }])!;
		expect(r.grade).toBeCloseTo(85.6667, 4);
		expect(r.lowest).toBeCloseTo(64.25, 10);
		expect(r.highest).toBeCloseTo(89.25, 10);
	});
	it("shows both readings when weights pass 100", () => {
		const r = weightedGrade([{ weight: 100, score: 85 }, { weight: 5, score: 100 }])!;
		expect(r.grade).toBeCloseTo(9000 / 105, 10);
		expect(r.outOf100).toBe(90);
	});
	it("has no grade without weights or scores", () => {
		expect(weightedGrade([])).toBeNull();
		expect(weightedGrade([{ weight: 0, score: 90 }])).toBeNull();
		expect(weightedGrade([{ weight: 10, score: null }])?.grade).toBeNull();
	});
});

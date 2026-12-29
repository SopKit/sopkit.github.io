import { describe, expect, it } from "bun:test";
import {
	PLUS_MINUS_SCALE,
	WHOLE_LETTER_SCALE,
	averageNeededOnRest,
	checkScale,
	checkScheme,
	effectiveTarget,
	finalNeededInPlan,
	finalPointsNeeded,
	gradeAfterFinal,
	letterFor,
	parseGrade,
	parseScores,
	parseTarget,
	planCategories,
	planGradeAfter,
	planPoints,
	roundDownGrade,
	roundUpScore,
	scoreNeeded,
	verdictFor,
	type FinalScheme,
} from "@/lib/calculators/final-grade";

describe("reading grades", () => {
	it("accepts percentages, fractions and letters", () => {
		expect(parseGrade("87.5%", PLUS_MINUS_SCALE)?.percent).toBe(87.5);
		expect(parseGrade("43/50", PLUS_MINUS_SCALE)?.percent).toBe(86);
		expect(parseGrade("b+", PLUS_MINUS_SCALE)).toEqual({ percent: 88.5, low: 87, high: 90, letter: "B+" });
		expect(parseGrade("A minus", PLUS_MINUS_SCALE)?.low).toBe(90);
		expect(parseGrade("A\u2212", PLUS_MINUS_SCALE)?.letter).toBe("A-");
		expect(parseGrade("A+", PLUS_MINUS_SCALE)?.high).toBe(100);
	});

	it("rejects what it cannot read", () => {
		for (const bad of ["", "abc", "H", "-5", "5/0", "900", "8..5", "B+", "1e3"]) {
			expect(parseGrade(bad, WHOLE_LETTER_SCALE)).toBeNull();
		}
	});

	it("uses the cutoff for a letter target", () => {
		expect(parseTarget("B+", PLUS_MINUS_SCALE)).toBe(87);
		expect(parseTarget("A", WHOLE_LETTER_SCALE)).toBe(90);
	});

	it("reads a list of scores and refuses the list if one is wrong", () => {
		expect(parseScores("78, 92; 45/50", PLUS_MINUS_SCALE)).toEqual([78, 92, 90]);
		expect(parseScores("78, x", PLUS_MINUS_SCALE)).toBeNull();
	});

	it("maps percentages to letters at the edges", () => {
		expect(letterFor(90, PLUS_MINUS_SCALE)).toBe("A-");
		expect(letterFor(89.99, PLUS_MINUS_SCALE)).toBe("B+");
		expect(letterFor(59.9, PLUS_MINUS_SCALE)).toBe("F");
		expect(letterFor(0.1 * 3 * 300, PLUS_MINUS_SCALE)).toBe("A-");
	});
});

describe("final with its own weight", () => {
	// 90 - 87 x 0.75 = 24.75; 24.75 / 0.25 = 99
	it("matches the textbook case: 87 now, want 90, final is 25%", () => {
		expect(scoreNeeded(87, { kind: "own", weight: 25 }, 90)).toBeCloseTo(99, 9);
	});

	it("reports guaranteed and impossible targets", () => {
		// 95 x 0.9 = 85.5 with a zero, so 80 is safe.
		expect(verdictFor(scoreNeeded(95, { kind: "own", weight: 10 }, 80))).toBe("guaranteed");
		// 70 x 0.8 = 56 and a perfect final adds 20, so 76 is the ceiling.
		expect(verdictFor(scoreNeeded(70, { kind: "own", weight: 20 }, 80))).toBe("impossible");
		expect(verdictFor(scoreNeeded(70, { kind: "own", weight: 20 }, 76))).toBe("possible");
	});

	it("handles a final worth the whole grade", () => {
		expect(scoreNeeded(12, { kind: "own", weight: 100 }, 65)).toBe(65);
		expect(checkScheme(50, { kind: "own", weight: 0 })).not.toBeNull();
	});
});

describe("final counted in the tests category", () => {
	it("averages the final in with earlier tests", () => {
		// Tests are half the grade and average 80 over 3 tests; other work averages 90, so the grade is 85.
		// Three tests plus the final must average 84 for the grade to be 0.5 x 84 + 45 = 87.
		// 4 x 84 - 240 = 96.
		const scheme: FinalScheme = { kind: "test", testWeight: 50, testsTaken: 3, testAverage: 80, countsAs: 1 };
		expect(scoreNeeded(85, scheme, 87)).toBeCloseTo(96, 9);
		expect(gradeAfterFinal(85, scheme, 96)).toBeCloseTo(87, 9);
	});

	it("lets the final count as two tests", () => {
		// (240 + 2x) / 5 = 84 gives x = 90.
		const scheme: FinalScheme = { kind: "test", testWeight: 50, testsTaken: 3, testAverage: 80, countsAs: 2 };
		expect(scoreNeeded(85, scheme, 87)).toBeCloseTo(90, 9);
	});

	it("flags numbers that contradict each other", () => {
		expect(checkScheme(40, { kind: "test", testWeight: 80, testsTaken: 3, testAverage: 90, countsAs: 1 })).toContain("do not fit");
		expect(checkScheme(85, { kind: "test", testWeight: 50, testsTaken: 3, testAverage: 80, countsAs: 1 })).toBeNull();
	});
});

describe("final replaces the lowest test", () => {
	// Tests 60, 80, 100 average 80 and are 30%; other work averages 90 and is 50%; the final is 20%.
	// Before the final: (24 + 45) / 0.8 = 86.25.
	const scheme: FinalScheme = { kind: "replaceLowest", weight: 20, testWeight: 30, tests: [60, 80, 100] };

	it("adds the test gain when the final beats the lowest test", () => {
		// Final 90: tests become (90 + 80 + 100) / 3 = 90, so 27 + 45 + 18 = 90.
		expect(gradeAfterFinal(86.25, scheme, 90)).toBeCloseTo(90, 9);
		expect(scoreNeeded(86.25, scheme, 90)).toBeCloseTo(90, 9);
	});

	it("changes nothing when the final is below the lowest test", () => {
		// Final 50: 69 + 10 = 79.
		expect(gradeAfterFinal(86.25, scheme, 50)).toBeCloseTo(79, 9);
		expect(scoreNeeded(86.25, scheme, 79)).toBeCloseTo(50, 9);
	});

	it("works when the final only replaces a test", () => {
		// Grade 80, tests 60/80/100 worth 30%: each point above 60 adds 0.1.
		const only: FinalScheme = { kind: "replaceLowest", weight: 0, testWeight: 30, tests: [60, 80, 100] };
		expect(scoreNeeded(80, only, 83)).toBeCloseTo(90, 9);
		expect(verdictFor(scoreNeeded(80, only, 80))).toBe("guaranteed");
	});

	it("rejects weights over 100%", () => {
		expect(checkScheme(80, { kind: "replaceLowest", weight: 60, testWeight: 50, tests: [80] })).toContain("more than 100%");
	});
});

describe("weighted categories", () => {
	const categories = [
		{ weight: 20, score: 95 },
		{ weight: 15, score: 88 },
		{ weight: 25, score: 81 },
		{ weight: 10, score: null },
	];

	it("averages graded work only and plans the rest", () => {
		const plan = planCategories({ categories, finalWeight: 30, expected: 90, scaleWeights: true });
		// (1900 + 1320 + 2025) / 60
		expect(plan.current).toBeCloseTo(5245 / 60, 9);
		expect(plan.banked).toBeCloseTo(52.45, 9);
		// 90 - 52.45 - 9 = 28.55; / 0.3 = 95.1667
		expect(finalNeededInPlan(plan, 90)).toBeCloseTo(95.1666667, 6);
		// 37.55 / 0.4 = 93.875
		expect(averageNeededOnRest(plan, 90)).toBeCloseTo(93.875, 9);
		expect(planGradeAfter(plan, 100)).toBeCloseTo(91.45, 9);
	});

	it("scales weights that do not add up to 100, or uses them as entered", () => {
		const input = { categories: [{ weight: 40, score: 80 }, { weight: 40, score: 90 }], finalWeight: 40, expected: null };
		// Scaled: thirds. 85 = (80 + 90 + x) / 3 gives x = 85.
		expect(finalNeededInPlan(planCategories({ ...input, scaleWeights: true }), 85)).toBeCloseTo(85, 9);
		// As entered: 32 + 36 + 0.4x = 85 gives x = 42.5.
		expect(finalNeededInPlan(planCategories({ ...input, scaleWeights: false }), 85)).toBeCloseTo(42.5, 9);
	});

	it("falls back to one average when nothing is graded", () => {
		const plan = planCategories({ categories: [{ weight: 60, score: null }], finalWeight: 40, expected: null, scaleWeights: true });
		expect(plan.current).toBeNull();
		expect(finalNeededInPlan(plan, 75)).toBeCloseTo(75, 9);
	});
});

describe("points-based course", () => {
	it("finds the points needed on the final", () => {
		// 1000-point course: 680 of 800 so far, 200-point final. 80% needs 800 points, so 120 more.
		const input = { earned: 680, possible: 800, finalPoints: 200, otherPoints: 0, expected: null };
		expect(planPoints(input).current).toBe(85);
		expect(planPoints(input).finalShare).toBe(20);
		expect(finalPointsNeeded(input, 80)).toBeCloseTo(120, 9);
	});

	it("counts other points still to come", () => {
		// 340/400 so far, 100 more at 90%, 150-point final: 85% of 650 = 552.5; 552.5 - 340 - 90 = 122.5.
		const input = { earned: 340, possible: 400, finalPoints: 150, otherPoints: 100, expected: 90 };
		expect(finalPointsNeeded(input, 85)).toBeCloseTo(122.5, 9);
	});
});

describe("rounding and scales", () => {
	it("never rounds in the student's disfavour", () => {
		expect(roundUpScore(94.6667)).toBe(94.7);
		expect(roundUpScore(96)).toBe(96);
		expect(roundUpScore(99.00000000001)).toBe(99);
		expect(roundDownGrade(89.996)).toBe(89.99);
		expect(roundDownGrade(90)).toBe(90);
	});

	it("lowers the bar by half a point when the teacher rounds", () => {
		expect(effectiveTarget(90, true)).toBe(89.5);
		expect(effectiveTarget(92.7, true)).toBe(92.5);
		expect(effectiveTarget(90, false)).toBe(90);
	});

	it("checks that cutoffs fall in order", () => {
		expect(checkScale(PLUS_MINUS_SCALE)).toBeNull();
		expect(checkScale([{ letter: "A", min: 80 }, { letter: "B", min: 85 }])).toContain("B must be lower");
	});
});

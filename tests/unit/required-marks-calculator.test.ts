import { describe, expect, it } from "bun:test";
import { checkRequiredMarks, requiredMarks } from "@/lib/calculators/academic-grades";

const at = (internal: number, internalMax: number, examMax: number, targetPercent: number) => requiredMarks({ internal, internalMax, examMax, targetPercent });

describe("required marks", () => {
	it("solves internal + exam = target share of the total", () => {
		// 75% of 100 is 75; 75 - 20 = 55 of 70 = 78.57%.
		const r = at(20, 30, 70, 75);
		expect(r).toMatchObject({ marks: 55, totalMax: 100, targetMarks: 75, verdict: "possible" });
		expect(r.examPercent).toBeCloseTo(78.571, 3);
	});
	it("rounds up to a whole mark, but not on floating point noise", () => {
		expect(at(12, 20, 80, 33).marks).toBe(21);
		expect(at(17.5, 25, 75, 60).marks).toBe(43);
		expect(at(0, 0, 80, 35).marks).toBe(28);
	});
	it("says when the target is reached or out of reach", () => {
		expect(at(25, 30, 70, 25).verdict).toBe("secured");
		const no = at(10, 30, 70, 90);
		expect(no).toMatchObject({ verdict: "impossible", marks: 80, bestPercent: 80 });
	});
	it("refuses impossible entries", () => {
		const base = { internal: 20, internalMax: 30, examMax: 70, targetPercent: 75 };
		expect(checkRequiredMarks(base)).toBeNull();
		expect(checkRequiredMarks({ ...base, internal: 35 })).toContain("more than the maximum");
		expect(checkRequiredMarks({ ...base, targetPercent: 120 })).toContain("100%");
		expect(checkRequiredMarks({ ...base, examMax: 0 })).toContain("final exam");
		expect(checkRequiredMarks({ ...base, internal: Number.NaN })).toContain("internal marks");
	});
});

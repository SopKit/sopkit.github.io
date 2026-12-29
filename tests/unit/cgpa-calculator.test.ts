import { describe, expect, it } from "bun:test";
import { cgpaFromSemesters } from "@/lib/calculators/academic-grades";

const rows = (...pairs: [string, string][]) => pairs.map(([sgpa, credits]) => ({ sgpa, credits }));

describe("CGPA", () => {
	it("gives the UGC guideline illustration: 969.4 / 144 = 6.73", () => {
		const r = cgpaFromSemesters(rows(["6.9", "20"], ["7.8", "22"], ["5.6", "25"], ["6.0", "26"], ["6.3", "26"], ["8.0", "25"]));
		expect(r.cgpa?.toFixed(2)).toBe("6.73");
		expect(r.totalCredits).toBe(144);
		expect(r.weighted).toBe(true);
	});
	it("averages plainly when no credits are given and skips empty rows", () => {
		const r = cgpaFromSemesters(rows(["8", ""], ["9", ""], ["", ""]));
		expect(r).toMatchObject({ cgpa: 8.5, weighted: false, semesters: 2 });
	});
	it("counts a zero semester instead of dropping it", () => {
		expect(cgpaFromSemesters(rows(["8", ""], ["0", ""])).cgpa).toBe(4);
	});
	it("explains bad rows", () => {
		expect(cgpaFromSemesters(rows(["88", "20"])).error).toContain("Semester 1");
		expect(cgpaFromSemesters(rows(["8", "20"], ["9", ""])).error).toContain("every semester");
		expect(cgpaFromSemesters(rows(["8", "0"])).error).toContain("credits");
		expect(cgpaFromSemesters(rows(["", ""]))).toMatchObject({ cgpa: null, error: null });
	});
});

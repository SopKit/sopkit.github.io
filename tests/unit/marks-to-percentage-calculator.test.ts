import { describe, expect, test } from "bun:test";
import { commonDivision, marksPercentage, readMarks } from "@/lib/calculators/marks-percentage";

describe("marks", () => {
	const rows = [
		{ name: "English", scored: "86", outOf: "100" },
		{ name: "Hindi", scored: "74", outOf: "100" },
		{ name: "Maths", scored: "92", outOf: "100" },
		{ name: "Science", scored: "68", outOf: "100" },
		{ name: "Social", scored: "81", outOf: "100" },
		{ name: "Computer", scored: "45", outOf: "50" },
		{ name: "", scored: "", outOf: "100" },
	];
	test("a row without marks does not lower the percentage", () => {
		const all = marksPercentage(readMarks(rows).subjects);
		expect([all?.scored, all?.outOf]).toEqual([446, 550]);
		expect(all?.percent).toBeCloseTo(81.0909, 3);
	});
	test("best of five compares percentages, not marks", () => {
		const best = marksPercentage(readMarks(rows).subjects, 5);
		expect(best?.dropped.map((s) => s.name)).toEqual(["Science"]);
		expect([best?.scored, best?.outOf]).toEqual([378, 450]);
	});
	test("names the row that is wrong", () => {
		expect(readMarks([{ name: "Physics", scored: "110", outOf: "100" }]).error).toBe("Physics: 110 is more than the maximum of 100.");
		expect(readMarks([{ name: "", scored: "-4", outOf: "100" }]).error).toContain("Subject 1");
		expect(readMarks([{ name: "", scored: "4", outOf: "" }]).error).toContain("maximum");
	});
	test("divisions", () => expect([60, 59.99, 45, 33, 32].map(commonDivision)).toEqual(["First", "Second", "Second", "Third", "Below 33%"]));
});

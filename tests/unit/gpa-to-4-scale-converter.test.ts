import { describe, expect, it } from "bun:test";
import { eceChartGpa, eceMarkLetter, gpaFromCourses, gpaText, linearGpa, wesMarkLetter } from "@/lib/calculators/cgpa-to-gpa";

describe("linear conversion", () => {
	it("is value / max x 4", () => {
		expect(linearGpa(8.5, 10)).toBeCloseTo(3.4, 10);
		expect(linearGpa(75, 100)).toBe(3);
		expect(linearGpa(4.2, 5)).toBeCloseTo(3.36, 10);
	});
	it("refuses values off the scale", () => {
		for (const [v, m] of [[-1, 10], [10.1, 10], [5, 0], [Number.NaN, 10]]) expect(linearGpa(v, m)).toBeNull();
	});
});

describe("ECE 2016 CGPA chart", () => {
	it("matches the printed rows", () => {
		// Read off slide 16 of the TAICEP presentation.
		const printed: [number, string][] = [
			[10, "4.00"], [9.5, "4.00"], [9, "4.00"], [8.9, "3.95"], [8.5, "3.75"], [8.4, "3.70"], [8, "3.50"], [7.9, "3.45"], [7.6, "3.30"],
			[7.4, "3.20"], [7, "3.00"], [6.9, "2.95"], [6.5, "2.75"], [6, "2.50"], [5.9, "2.45"], [5.5, "2.25"], [5.1, "2.05"], [5, "2.00"],
		];
		for (const [cgpa, gpa] of printed) expect(gpaText(eceChartGpa(cgpa) ?? Number.NaN)).toBe(gpa);
	});
	it("says nothing below 5.0, where the chart stops", () => {
		expect(eceChartGpa(4.99)).toBeNull();
		expect(eceChartGpa(10.01)).toBeNull();
	});
});

it("never gives a lower result for a higher grade", () => {
	let linear = -1;
	let chart = -1;
	for (let i = 0; i <= 1000; i++) {
		const l = linearGpa(i / 100, 10) as number;
		expect(l).toBeGreaterThanOrEqual(linear);
		linear = l;
		const c = eceChartGpa(i / 100);
		if (c !== null) {
			expect(c).toBeGreaterThanOrEqual(chart);
			chart = c;
		}
	}
	const rank = { A: 4, B: 3, C: 2, "D or F": 1, F: 0 };
	for (let p = 1; p <= 100; p++) {
		expect(rank[eceMarkLetter(p)!.letter]).toBeGreaterThanOrEqual(rank[eceMarkLetter(p - 1)!.letter]);
		expect(rank[wesMarkLetter(p)!.letter]).toBeGreaterThanOrEqual(rank[wesMarkLetter(p - 1)!.letter]);
	}
});

describe("course by course", () => {
	it("works the five-course marksheet by hand: 127/16, 54.5/16 and 58/16", () => {
		const r = gpaFromCourses([
			{ credits: 4, points: 8 },
			{ credits: 4, points: 9 },
			{ credits: 3, points: 7 },
			{ credits: 3, points: 6 },
			{ credits: 2, points: 10 },
		])!;
		expect(r.credits).toBe(16);
		expect(gpaText(r.cgpa)).toBe("7.94");
		expect(gpaText(r.linear)).toBe("3.18");
		expect(gpaText(r.half)).toBe("3.41");
		expect(gpaText(r.whole)).toBe("3.63");
	});
	it("counts a fail as zero with its credits", () => {
		expect(gpaFromCourses([{ credits: 3, points: 10 }, { credits: 3, points: 0 }])!.whole).toBe(2);
	});
	it("refuses rows it cannot read", () => {
		expect(gpaFromCourses([])).toBeNull();
		expect(gpaFromCourses([{ credits: 0, points: 8 }])).toBeNull();
		expect(gpaFromCourses([{ credits: 3, points: 7.5 }])).toBeNull();
	});
});

describe("letters for one mark", () => {
	it("follows the two published tables", () => {
		expect([60, 59.9, 50, 49, 40, 39].map((p) => eceMarkLetter(p)!.letter)).toEqual(["A", "B", "B", "C", "C", "D or F"]);
		expect([70, 69, 50, 49, 35, 34].map((p) => wesMarkLetter(p)!.letter)).toEqual(["A", "B", "B", "C", "C", "F"]);
	});
});

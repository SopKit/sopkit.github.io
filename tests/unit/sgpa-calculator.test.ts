import { expect, it } from "bun:test";
import { creditWeighted } from "@/lib/calculators/academic-grades";

it("gives the UGC guideline illustration: 139 / 20 = 6.95", () => {
	const courses = [[3, 8], [4, 7], [3, 6], [3, 10], [3, 5], [4, 6]].map(([credits, value]) => ({ credits, value }));
	expect(creditWeighted(courses)).toBeCloseTo(6.95, 10);
});

it("weights half-credit labs and has no answer without credits", () => {
	expect(creditWeighted([{ credits: 4, value: 8 }, { credits: 0.5, value: 10 }])).toBeCloseTo(37 / 4.5, 10);
	expect(creditWeighted([])).toBeNull();
	expect(creditWeighted([{ credits: 0, value: 9 }])).toBeNull();
});

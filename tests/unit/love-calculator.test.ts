import { expect, it } from "bun:test";
import { loveScore } from "@/lib/calculators/love-score";

it("gives the same number in either order, with any case or spacing", () => {
	expect(loveScore("Romeo", "Juliet")).toEqual(loveScore(" juliet ", "ROMEO"));
	expect(loveScore("Mary  Jane", "Peter")).toEqual(loveScore("Peter", "mary jane"));
});

it("stays between 55 and 100 for the main score, as the page says", () => {
	for (let i = 0; i < 500; i++) {
		const { score } = loveScore(`name${i}`, `other${i * 7}`);
		expect(score).toBeGreaterThanOrEqual(55);
		expect(score).toBeLessThanOrEqual(100);
	}
});

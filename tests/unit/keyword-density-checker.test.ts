import { describe, expect, test } from "bun:test";
import { densityReport, sentencesOf } from "@/lib/seo-tools/keyword-density";

describe("keyword-density-checker", () => {
	test("counted by hand: 2 of 10 words", () => {
		const report = densityReport("Red tea and green tea are both made from leaves.", "tea", false);
		expect(report.totalWords).toBe(10);
		expect(report.focus).toMatchObject({ count: 2, density: 20, firstAt: 2 });
	});
	test("phrases of several words are found, whatever their case", () => {
		const report = densityReport("Filter coffee is strong. I like FILTER COFFEE.", "filter coffee", false);
		expect(report.focus?.count).toBe(2);
	});
	test("a phrase does not run across a full stop", () => {
		expect(densityReport("I sell filter. Coffee is extra.", "filter coffee", false).focus?.count).toBe(0);
	});
	test("part of a longer word is not a match", () => {
		expect(densityReport("Cats and catalogues", "cat", false).focus?.count).toBe(0);
	});
	test("Hindi vowel signs stay with their letters", () => {
		expect(sentencesOf("हिन्दी में लिखना आसान है।")).toEqual([["हिन्दी", "में", "लिखना", "आसान", "है"]]);
	});
	test("decimals and apostrophes stay in one word", () => {
		expect(sentencesOf("It's 3.5 km")).toEqual([["it's", "3.5", "km"]]);
	});
	test("empty text gives zeros, not NaN", () => {
		expect(densityReport("", "tea", true)).toMatchObject({ totalWords: 0, focus: { count: 0, density: 0 } });
	});
	test("common words can be hidden", () => {
		const text = "the cat and the dog and the bird";
		expect(densityReport(text, "", false).top[1][0]).toMatchObject({ phrase: "the", count: 3 });
		expect(densityReport(text, "", true).top[1].map((row) => row.phrase)).not.toContain("the");
	});
});

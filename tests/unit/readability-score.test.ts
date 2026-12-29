import { describe, expect, it } from "bun:test";
import { analyseText, countSyllables, scoresFromTotals } from "@/lib/text/readability";

describe("readability formulas against published samples", () => {
	it("Flesch and Flesch-Kincaid: the platypus sentence scores 37.5 and 11.3", () => {
		const result = analyseText("The Australian platypus is seemingly a hybrid of a mammal and reptilian creature.");
		expect(result?.totals).toMatchObject({ words: 13, sentences: 1, syllables: 24 });
		expect(result?.scores.fleschReadingEase).toBeCloseTo(37.5, 1);
		expect(result?.scores.fleschKincaidGrade).toBeCloseTo(11.3, 1);
	});

	it("Flesch: 'The cat sat on the mat' scores 116", () => {
		expect(analyseText("The cat sat on the mat.")?.scores.fleschReadingEase).toBeCloseTo(116.1, 1);
	});

	it("Coleman-Liau: 119 words, 5 sentences and 639 letters give 14.5", () => {
		const totals = { words: 119, sentences: 5, letters: 639, syllables: 200, complexWords: 0 };
		expect(scoresFromTotals(totals).colemanLiau).toBeCloseTo(14.5, 1);
	});

	it("Gunning Fog: 100 words, 5 sentences and 10 hard words give 12", () => {
		const totals = { words: 100, sentences: 5, letters: 450, syllables: 150, complexWords: 10 };
		expect(scoresFromTotals(totals).gunningFog).toBeCloseTo(12, 5);
	});
});

describe("counting", () => {
	it("leaves names, compounds and -ed, -es, -ing endings out of the hard words", () => {
		const result = analyseText("We asked Alexandria about well-documented expected expanses of beautiful water.");
		expect(result?.hardWords.map((entry) => entry.word)).toEqual(["beautiful"]);
	});

	it("does not end a sentence at an abbreviation", () => {
		expect(analyseText("Dr. Smith met Mr. Jones at 9 a.m. in the café. He was late.")?.totals.sentences).toBe(2);
	});

	const syllables: Record<string, number> = {
		make: 1, table: 2, wanted: 2, called: 1, boxes: 2, movement: 2, careful: 2, radio: 3, various: 3, million: 2, nation: 2,
		player: 2, created: 3, unique: 2, rhythm: 2, didn: 1, café: 2, automatically: 5, "didn't": 2, "don't": 1, water: 2, people: 2,
	};
	for (const [word, count] of Object.entries(syllables)) it(`${word} has ${count}`, () => expect(countSyllables(word)).toBe(count));

	it("declines text without Latin letters", () => {
		expect(analyseText("यह हिन्दी है।")).toBeNull();
		expect(analyseText("")).toBeNull();
	});
});

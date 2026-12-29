import { describe, expect, test } from "bun:test";
import { generateLorem } from "@/lib/text/lorem-ipsum";

const make = (options: Partial<Parameters<typeof generateLorem>[0]>) =>
	generateLorem({ unit: "words", count: 10, classicStart: true, html: false, seed: 1, ...options });

describe("lorem ipsum", () => {
	test("exact word counts, with and without the classic start", () => {
		for (const count of [1, 2, 7, 69, 70, 500]) {
			for (const classicStart of [true, false]) {
				for (let seed = 0; seed < 20; seed++) expect(make({ count, classicStart, seed }).split(" ")).toHaveLength(count);
			}
		}
	});
	test("exact character counts that survive trimming", () => {
		for (const count of [1, 2, 5, 160, 280, 445, 446, 2000]) {
			for (let seed = 0; seed < 20; seed++) expect(make({ unit: "characters", count, seed, classicStart: seed % 2 === 0 }).trim()).toHaveLength(count);
		}
	});
	test("paragraphs and sentences", () => {
		expect(make({ unit: "paragraphs", count: 4 }).split("\n\n")).toHaveLength(4);
		expect(make({ unit: "sentences", count: 12 }).match(/\./g)).toHaveLength(12);
		expect(make({ unit: "paragraphs", count: 2, html: true })).toMatch(/^<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit\. .*<\/p>\n<p>.*<\/p>$/);
	});
	test("switching the classic start off really changes the beginning", () => {
		expect(make({ count: 30 })).toStartWith("Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed");
		expect(make({ count: 30, classicStart: false })).not.toStartWith("Lorem ipsum dolor");
	});
	test("no word twice in a row", () => {
		const words = make({ count: 5000, classicStart: false }).toLowerCase().match(/[a-z]+/g) ?? [];
		expect(words.filter((word, index) => word === words[index - 1])).toEqual([]);
	});
	test("same seed, same text; next seed, other text", () => {
		expect(make({ unit: "sentences", seed: 3 })).toBe(make({ unit: "sentences", seed: 3 }));
		expect(make({ unit: "sentences", seed: 3 })).not.toBe(make({ unit: "sentences", seed: 4 }));
	});
});

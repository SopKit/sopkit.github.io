import { describe, expect, it } from "bun:test";
import { buildEnglishTest, ENGLISH_PASSAGES, plainText } from "@/lib/typing/english-passages";
import { editDistance, scoreEnglish } from "@/lib/typing/english-score";

const TEXT = "The kettle is already loud by six".split(" "); // 33 characters

describe("speed", () => {
	it("counts five keystrokes as a word", () => {
		const score = scoreEnglish(TEXT, TEXT.join(" "), 60);
		expect(score.keystrokes).toBe(33);
		expect(score.grossWpm).toBeCloseTo(6.6, 5);
		expect(score.netWpm).toBeCloseTo(6.6, 5);
		expect(score.letterAccuracy).toBe(100);
		expect(score.keysPerHour).toBe(1980);
	});
	it("matches the published 35 wpm = 10,500 key depressions an hour", () => {
		// 175 characters in a minute.
		const words = Array.from({ length: 35 }, () => "abcd");
		const score = scoreEnglish(words, `${words.join(" ")} `, 60);
		expect(score.keystrokes).toBe(175);
		expect(score.grossWpm).toBe(35);
		expect(score.keysPerHour).toBe(10_500);
	});
	it("takes one word off for each wrong word", () => {
		const score = scoreEnglish(TEXT, "The kettel is already loud by six", 60);
		expect(score.errors).toBe(1);
		expect(score.netWpm).toBeCloseTo(5.6, 5);
		// kettel for kettle: two letters are wrong, so 31 of 33 are right.
		expect(score.letterErrors).toBe(2);
		expect(score.letterAccuracy).toBeCloseTo((31 / 33) * 100, 5);
	});
	it("a missed letter or word does not spoil what follows", () => {
		// The old test compared letter by letter, so one missing letter made all later ones wrong.
		expect(scoreEnglish(TEXT, "The ketle is already loud by six", 60).errors).toBe(1);
		const skipped = scoreEnglish(TEXT, "The kettle already loud by six", 60);
		expect([skipped.missed, skipped.wrong]).toEqual([1, 0]);
	});
	it("does not count a word cut off by the clock", () => {
		const score = scoreEnglish(TEXT, "The kettle is alre", 60);
		expect(score.errors).toBe(0);
		expect(score.unfinished).toBe("alre");
	});
	it("handles nothing typed", () => {
		const score = scoreEnglish(TEXT, "", 60);
		expect([score.grossWpm, score.netWpm, score.letterAccuracy]).toEqual([0, 0, 0]);
	});
});

describe("edit distance", () => {
	it("agrees with the textbook example", () => {
		expect(editDistance("kitten", "sitting")).toBe(3);
		expect(editDistance("", "abc")).toBe(3);
		expect(editDistance("abc", "abc")).toBe(0);
	});
});

describe("texts", () => {
	it("use only keys of a normal keyboard and single spaces", () => {
		for (const p of ENGLISH_PASSAGES) {
			expect(p.text).toMatch(/^[\x20-\x7e]+$/);
			expect(p.text).not.toMatch(/ {2}|^ | $/);
			expect(p.text.split(" ").length).toBeGreaterThan(80);
		}
	});
	it("are long enough for the time and start with the chosen one", () => {
		for (const minutes of [1, 2, 5, 10]) {
			const test = buildEnglishTest("maps", minutes, false);
			expect(test[0].slice(0, 3)).toEqual(["Every", "flat", "map"]);
			expect(test.flat().length).toBeGreaterThanOrEqual(minutes * 200);
		}
	});
	it("can leave out capitals and punctuation", () => {
		expect(plainText("Dear Ms Fernandes, it's 9 pm.")).toBe("dear ms fernandes its 9 pm");
	});
});

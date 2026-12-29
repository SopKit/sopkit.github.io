import { describe, expect, it } from "bun:test";
import { countLengths, countSms, simplifyForSms, xLength } from "@/lib/text/platform-length";

describe("X post length", () => {
	// From WeightedTweetsWithDiscountedEmojiCounterTest in twitter-text's
	// conformance/validate.yml.
	const published: [string, number][] = [
		["Hi http://test.co", 26],
		["http://test.co", 23],
		["H🐱☺👨‍👩‍👧‍👦", 7],
		["😷👾😡🔥💩", 10],
		["🙋🏽👨‍🎤", 4],
		["1⃣", 2],
		["Unicode 10.0 emoji: 🤪; 🧕; 🧕🏾; 🏴󠁧󠁢󠁥󠁮󠁧󠁿", 34],
		["Unicode 9.0 emoji: 🤠; 💃; 💃🏾", 29],
		["randomurlrandomurlrandomurlrandomurlrandomurlrandomurlrandomurls.com", 68],
		["A\u0301B", 2],
	];
	for (const [text, length] of published) it(`${text.slice(0, 24)} is ${length}`, () => expect(xLength(text)).toBe(length));

	it("counts Chinese as 2, Hindi as 1 and café as 4", () => {
		expect(xLength("你好")).toBe(4);
		expect(xLength("नमस्ते")).toBe(6);
		expect(xLength("cafe\u0301")).toBe(4);
	});

	it("counts bare domains and long links as 23, but not e-mail addresses", () => {
		expect(xLength("See example.com.")).toBe(4 + 23 + 1);
		expect(xLength(`https://example.com/${"a".repeat(200)}`)).toBe(23);
		expect(xLength("me@example.com")).toBe(14);
	});
});

describe("SMS parts", () => {
	it("uses 160 and 153 for GSM-7", () => {
		expect(countSms("a".repeat(160))).toMatchObject({ encoding: "GSM-7", segments: 1, remaining: 0 });
		expect(countSms("a".repeat(161))).toMatchObject({ segments: 2, remaining: 145 });
		expect(countSms("a".repeat(306)).segments).toBe(2);
		expect(countSms("a".repeat(307)).segments).toBe(3);
	});

	it("uses 70 and 67 for Unicode", () => {
		expect(countSms("क".repeat(70))).toMatchObject({ encoding: "UCS-2", segments: 1 });
		expect(countSms("क".repeat(71))).toMatchObject({ segments: 2, perSegment: 67 });
		expect(countSms("क".repeat(135)).segments).toBe(3);
	});

	it("counts the euro sign and brackets twice", () => {
		expect(countSms("€[]").units).toBe(6);
		expect(countSms("€".repeat(81)).segments).toBe(2);
	});

	it("never splits an emoji between two parts", () => {
		// 36 emoji are 72 units: 33 fit in a part of 67, leaving 1 unit empty.
		expect(countSms("😀".repeat(36))).toMatchObject({ segments: 2, remaining: 67 - 6 });
	});

	it("accepts é and ñ but not ê or a curly quote", () => {
		expect(countSms("éñÇ").encoding).toBe("GSM-7");
		expect(countSms("ê’").nonGsm).toEqual(["ê", "’"]);
	});

	it("swaps typographic marks for GSM ones", () => {
		expect(simplifyForSms("“Don’t” — wait…")).toBe('"Don\'t" - wait...');
		expect(countSms(simplifyForSms("“Don’t” — wait…")).encoding).toBe("GSM-7");
	});
});

describe("plain lengths", () => {
	it("separates what you see from what computers store", () => {
		expect(countLengths("👨‍👩‍👧 é")).toMatchObject({ visible: 3, visibleNoSpaces: 2, letters: 1, utf16: 10, utf8: 21 });
	});
});

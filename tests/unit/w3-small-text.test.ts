import { describe, expect, test } from "bun:test";
import { wordsToDigits } from "@/lib/text/number-words";
import { isPalindrome, reverseText } from "@/lib/text/reverse";
import { makeSlug } from "@/lib/text/slug";

const digits = (text: string, options = {}) => wordsToDigits(text, options).text;

describe("reverse", () => {
	test("letters", () => {
		expect(reverseText("Hello World!", "letters")).toBe("!dlroW olleH");
		expect(reverseText("café 👨‍👩‍👧 नमस्ते", "letters")).toBe("स्तेमन 👨‍👩‍👧 éfac");
		expect(reverseText("ab\ncd", "letters")).toBe("ba\ndc");
		expect(reverseText("ab\ncd", "letters", true)).toBe("dc\nba");
		expect(reverseText("ab\r\ncd", "letters")).toBe("ba\ndc");
	});
	test("words keep the spaces", () => {
		expect(reverseText("  one  two three", "words")).toBe("  three  two one");
		expect(reverseText("a b\nc d", "words")).toBe("b a\nd c");
		expect(reverseText("a b\nc d", "words", true)).toBe("d c\nb a");
	});
	test("inside words and lines", () => {
		expect(reverseText("one two\nthree", "inside")).toBe("eno owt\neerht");
		expect(reverseText("a\nb\nc\n", "lines")).toBe("c\nb\na\n");
	});
	test("palindromes", () => {
		expect(isPalindrome("Was it a car or a cat I saw?")).toBe(true);
		expect(isPalindrome("Ésope reste ici et se repose")).toBe(true);
		expect(isPalindrome("hello")).toBe(false);
	});
});

describe("number words", () => {
	const cases: [string, string][] = [
		["one thousand two hundred thirty-four", "1234"],
		["Two Hundred and Five", "205"],
		["nineteen hundred", "1900"],
		["nineteen eighty-four", "1984"],
		["twenty twenty-six", "2026"],
		["nineteen oh five", "1905"],
		["three million, two apples", "3000000, 2 apples"],
		["one million two hundred thousand and seven", "1200007"],
		["five lakh forty thousand", "540000"],
		["two crore five lakh", "20500000"],
		["two lakh crore", "2000000000000"],
		["five thousand two hundred crore", "52000000000"],
		["one point five million", "1500000"],
		["three point one four one five nine", "3.14159"],
		["point five", "0.5"],
		["zero point zero five", "0.05"],
		["minus forty-two", "-42"],
		["a hundred people and a thousand reasons", "100 people and 1000 reasons"],
		["a dog and an apple", "a dog and an apple"],
		["2.5 million rupees, 40 thousand", "2500000 rupees, 40000"],
		["the twenty-first century, one hundred and third", "the 21st century, 103rd"],
		["the first second", "the first second"],
		["five five five", "5 5 5"],
		["nine hundred ninety-nine trillion nine hundred ninety-nine billion nine hundred ninety-nine million nine hundred ninety-nine thousand nine hundred ninety-nine", "999999999999999"],
		["one decillion one", "1000000000000000000000000000000001"],
		["I have twenty-three cats and two dogs.", "I have 23 cats and 2 dogs."],
		["no one knows", "no one knows"],
		["one", "1"],
		["forty\nfifty", "40\n50"],
		["twenty, thirty", "20, 30"],
		["Room 12 has 3 beds", "Room 12 has 3 beds"],
		["stone phone twoness", "stone phone twoness"],
		["One Lakh Twenty Three Thousand Four Hundred Fifty Six Only", "123456 Only"],
		["zero", "0"],
		["two and a half", "2 and a half"],
		["hundred", "hundred"],
		["two thousand and twenty six", "2026"],
		["thirty five hundred", "3500"],
	];
	for (const [words, wanted] of cases) test(words.slice(0, 60), () => expect(digits(words)).toBe(wanted));
	test("grouping", () => {
		expect(digits("twelve million three hundred forty-five thousand six hundred seventy-eight", { grouping: "western" })).toBe("12,345,678");
		expect(digits("twelve million three hundred forty-five thousand six hundred seventy-eight", { grouping: "indian" })).toBe("1,23,45,678");
	});
	test("lone one and ordinals", () => {
		expect(digits("no one", { loneOne: true })).toBe("no 1");
		expect(digits("first and twelfth", { ordinals: true })).toBe("1st and 12th");
	});
});

describe("slugs", () => {
	const cases: [string, string][] = [
		["Mastering Next.js 16 & Modern Web App Development!", "mastering-next-js-16-and-modern-web-app-development"],
		["Crème brûlée – don’t burn it", "creme-brulee-dont-burn-it"],
		["Straße, Øl, Łódź", "strasse-ol-lodz"],
		["Привет, мир", "privet-mir"],
		["Αθήνα σήμερα", "athina-simera"],
		["हिंदी में लिखें", "hindi-mein-likhen"],
		["भारत का संविधान", "bharat-ka-samvidhan"],
		["सरकार लिखने समझना कमरा", "sarkar-likhne-samajhna-kamra"],
		["राजनीति विज्ञान, मित्र और शब्द २०२६", "rajneeti-vigyan-mitra-aur-shabd-2026"],
		["हमारे बारे में: ज़्यादा जानकारी", "hamare-bare-mein-zyada-jankari"],
		["Save 20% on 1,000 items", "save-20-percent-on-1000-items"],
		["C++ vs C#", "cpp-vs-c-sharp"],
		["  --hello__world--  ", "hello-world"],
		["日本", ""],
	];
	for (const [title, wanted] of cases) test(title, () => expect(makeSlug(title)).toBe(wanted));
	test("options", () => {
		expect(makeSlug("Über die Brücke", { german: true })).toBe("ueber-die-bruecke");
		expect(makeSlug("日本 の 旅", { latinOnly: false })).toBe("日本-の-旅");
		expect(makeSlug("हिंदी में लिखें", { latinOnly: false })).toBe("हिंदी-में-लिखें");
		expect(makeSlug("The Best Way to Cook the Rice", { dropSmallWords: true })).toBe("best-way-cook-rice");
		expect(makeSlug("The And", { dropSmallWords: true })).toBe("the-and");
		expect(makeSlug("one two three four", { maxLength: 9 })).toBe("one-two");
		expect(makeSlug("incomprehensibilities", { maxLength: 6 })).toBe("incomp");
		expect(makeSlug("Hello World", { lowercase: false, separator: "_" })).toBe("Hello_World");
	});
});

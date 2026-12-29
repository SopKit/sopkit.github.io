import { describe, expect, test } from "bun:test";
import { findNumbers } from "@/lib/text/find-numbers";
import { showWhitespace } from "@/lib/text/invisible";
import { toTitle } from "@/lib/text/title-style";
import { lineThrough, turnUpsideDown } from "@/lib/text/turned";

describe("title styles", () => {
	const title = "a guide to working with data: the parts nobody told you about";
	test("small words follow the chosen guide", () => {
		expect(toTitle(title, "every")).toBe("A Guide To Working With Data: The Parts Nobody Told You About");
		expect(toTitle(title, "ap")).toBe("A Guide to Working With Data: The Parts Nobody Told You About");
		expect(toTitle(title, "chicago")).toBe("A Guide to Working with Data: The Parts Nobody Told You About");
		// Chicago's own example of the change made in the 18th edition.
		expect(toTitle("much ado about nothing", "chicago")).toBe("Much Ado About Nothing");
		expect(toTitle("much ado about nothing", "mla")).toBe("Much Ado about Nothing");
	});
	test("a small last word: capital except in APA", () => {
		expect(toTitle("what to look for", "ap")).toBe("What to Look For");
		expect(toTitle("what to look for", "apa")).toBe("What to Look for");
	});
	test("keeps NASA, apostrophes, Hindi and lists", () => {
		expect(toTitle("NASA's plan for the moon\nmy dog's day", "ap")).toBe("NASA's Plan for the Moon\nMy Dog's Day");
		expect(toTitle("नमस्ते दुनिया and éclair", "ap")).toBe("नमस्ते दुनिया and Éclair");
	});
});

describe("upside down", () => {
	test("letters, digits and capitals", () => {
		expect(turnUpsideDown("Hello, World 2026!").text).toBe("¡9ᄅ0ᄅ plɹoM ‘ollǝH");
		expect(turnUpsideDown("Hello", { smallLetters: true }).text).toBe("ollǝɥ");
		const text = "Each few lines, 1234567890 (yes)? THE FAMILY!";
		expect(turnUpsideDown(turnUpsideDown(text).text).text).toBe(text);
	});
	test("line order, accents, emoji and Hindi stay whole", () => {
		expect(turnUpsideDown("ab\ncd").text).toBe("pɔ\nqɐ");
		expect(turnUpsideDown("ab\ncd", { keepLineOrder: true }).text).toBe("qɐ\npɔ");
		const out = turnUpsideDown("नि👩‍👧a");
		expect(out.text).toBe("ɐ👩‍👧नि");
		expect(out.unchanged).toEqual(["नि"]);
		expect(turnUpsideDown("é").text).toBe("ǝ\u0301");
	});
	test("strikethrough goes after whole characters", () => {
		expect(lineThrough("a b", "\u0336", true)).toBe("a\u0336 b\u0336");
		expect(lineThrough("नि👩‍👧", "\u0336", true)).toBe("नि\u0336👩‍👧\u0336");
	});
});

describe("hidden characters", () => {
	test("names them and says where", () => {
		const { text, found, trailing } = showWhitespace("a\u00a0b\tc \nx\u200by\r\n");
		expect(text).toBe("a⍽b→\tc·↵\nx[ZWSP]y␍↵\n");
		expect(found.find((item) => item.code === "U+200B")).toMatchObject({ count: 1, line: 2 });
		expect(trailing).toEqual([1]);
	});
});

describe("numbers in text", () => {
	const plain = (text: string, options = {}) => findNumbers(text, options).map((item) => item.plain);
	test("thousands, Indian grouping, signs and exponents", () => {
		expect(plain("Paid 1,234.56 and ₹12,34,567 at -5°C, +3 or 6.02e23, .5 off")).toEqual(["1234.56", "1234567", "-5", "3", "6.02e23", "0.5"]);
	});
	test("hyphens in ranges and names are not minus signs", () => {
		expect(plain("pages 10-20 of COVID-19, A4, 5kg")).toEqual(["10", "20", "19", "4", "5"]);
	});
	test("dates and times are skipped unless asked for", () => {
		expect(plain("On 2026-12-30 at 10:45, version 1.2.3 sold 7")).toEqual(["7"]);
		expect(plain("On 2026-12-30", { skipDates: false })).toEqual(["2026", "12", "30"]);
	});
	test("decimal comma and duplicates", () => {
		expect(plain("1.234,56 EUR und 2,5", { decimalComma: true })).toEqual(["1234.56", "2.5"]);
		expect(plain("7 7 8", { unique: true })).toEqual(["7", "8"]);
	});
});

test("every fancy alphabet reads back as the letters that were typed", async () => {
	const { styleText, toPlainText } = await import("@/lib/text/unicode-styles");
	const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
	const styles = ["bold-serif", "bold-sans", "bold-italic-serif", "bold-italic-sans", "bold-script", "bold-fraktur", "italic-serif", "italic-sans", "script", "circled", "fraktur", "double-struck", "monospace", "wide"] as const;
	for (const style of styles) {
		const styled = styleText(letters, style);
		expect(styled.unchanged).toEqual([]);
		expect(new Set(styled.text).size).toBe(52);
		expect(toPlainText(styled.text).text).toBe(letters);
	}
	for (const style of ["double-struck", "monospace", "wide", "circled"] as const) expect(toPlainText(styleText("0123456789", style).text).text).toBe("0123456789");
	for (const style of ["circled-black", "squared", "squared-black"] as const) expect(toPlainText(styleText(letters, style).text).text).toBe(letters.toUpperCase().slice(0, 26).repeat(2));
	expect(styleText("Q C", "fraktur").text).toBe("𝔔 ℭ");
	expect(styleText("aA0", "monospace").text).toBe("𝚊𝙰𝟶");
});

test("tag lists keep Hindi and accented words whole", async () => {
	const { formatTag, joinTags, uniqueTags } = await import("@/lib/text/tag-list");
	const { phrasesFromText } = await import("@/lib/writers/hashtags");
	const words = phrasesFromText("हिन्दी व्याकरण की किताब। हिन्दी व्याकरण सीखें।", 10).map((item) => item.phrase);
	expect(words[0]).toBe("हिन्दी व्याकरण");
	expect(formatTag("हिन्दी व्याकरण", "hyphen", "lower")).toBe("हिन्दी-व्याकरण");
	expect(formatTag("Dutch oven", "none", "capitals", "#")).toBe("#DutchOven");
	expect(formatTag("crème brûlée", "underscore", "typed")).toBe("crème_brûlée");
	expect(joinTags(["dutch oven", "bread"], "space")).toBe('"dutch oven" bread');
	expect(uniqueTags(["Bread", "bread", "", "oven"])).toEqual(["Bread", "oven"]);
});

import { describe, expect, it } from "bun:test";
import { carryPicks, convertPieces, convertToHindi, suggestHindi, tokenize } from "@/lib/hindi/phonetic";

const first = (word: string) => suggestHindi(word)[0];

describe("one word typed the way people type it", () => {
	// Everyday Roman spellings on the left, dictionary spellings on the right.
	const PAIRS: ReadonlyArray<readonly [roman: string, hindi: string]> = [
		["kitab", "किताब"], ["bharat", "भारत"], ["namaste", "नमस्ते"], ["kshatriya", "क्षत्रिय"], ["gyan", "ज्ञान"], ["shri", "श्री"],
		["hindi", "हिंदी"], ["mera", "मेरा"], ["naam", "नाम"], ["kya", "क्या"], ["hai", "है"], ["hain", "हैं"], ["nahi", "नहीं"], ["main", "मैं"],
		["mein", "में"], ["aap", "आप"], ["dhanyavaad", "धन्यवाद"], ["dhanyawad", "धन्यवाद"], ["vidyalaya", "विद्यालय"], ["pariksha", "परीक्षा"],
		["shiksha", "शिक्षा"], ["swasthya", "स्वास्थ्य"], ["prashn", "प्रश्न"], ["krishna", "कृष्ण"], ["rashtra", "राष्ट्र"], ["parivar", "परिवार"],
		["padhai", "पढ़ाई"], ["ladka", "लड़का"], ["ladki", "लड़की"], ["achha", "अच्छा"], ["accha", "अच्छा"], ["chhota", "छोटा"],
		["yahan", "यहाँ"], ["kyunki", "क्योंकि"], ["zaroor", "ज़रूर"], ["dilli", "दिल्ली"], ["sarkar", "सरकार"], ["karyalay", "कार्यालय"],
		["dharm", "धर्म"], ["gaon", "गाँव"], ["paani", "पानी"], ["pani", "पानी"], ["school", "स्कूल"], ["samachar", "समाचार"], ["Bharat", "भारत"],
	];

	it("puts the usual word first", () => {
		const wrong = PAIRS.filter(([roman, hindi]) => first(roman)?.normalize("NFC") !== hindi.normalize("NFC")).map(([roman, hindi]) => `${roman}: ${first(roman)}, not ${hindi}`);
		expect(wrong).toEqual([]);
	});

	it("offers the other words the same letters can mean", () => {
		for (const [roman, words] of [
			["kam", ["कम", "काम"]],
			["bal", ["बल", "बाल"]],
			["din", ["दिन", "दीन"]],
			["ki", ["की", "कि"]],
			["dal", ["दाल", "दल", "डाल"]],
			["mela", ["मेला", "मैला"]],
			["hindi", ["हिंदी", "हिन्दी"]],
		] as const) {
			const got = suggestHindi(roman).map((w) => w.normalize("NFC"));
			for (const word of words) expect(got).toContain(word.normalize("NFC"));
			expect(new Set(got).size).toBe(got.length);
		}
	});

	it("still spells a word that is not in the list", () => {
		expect(suggestHindi("blorina").length).toBeGreaterThan(0);
		for (const word of suggestHindi("blorina")) expect(word).toMatch(/^[\u0900-\u097F]+$/);
	});
});

describe("whole text", () => {
	it("converts sentences and leaves spaces, digits and lines alone", () => {
		expect(convertToHindi("kitab bharat")).toBe("किताब भारत");
		expect(convertToHindi("mera naam Ravi hai.\n\nmain 25 saal ka hoon.").normalize("NFC")).toBe("मेरा नाम रवि है।\n\nमैं 25 साल का हूँ।");
		expect(convertToHindi("")).toBe("");
	});

	it("keeps Hindi that is already there", () => {
		expect(convertToHindi("भारत mera desh है")).toBe("भारत मेरा देश है");
	});

	it("turns a full stop into a danda only when asked, and never inside a number", () => {
		expect(convertToHindi("ghar.")).toBe("घर।");
		expect(convertToHindi("ghar.", { danda: false })).toBe("घर.");
		expect(convertToHindi("3.5 kilo")).toStartWith("3.5 ");
	});

	it("leaves addresses and, in mixed text, capital abbreviations", () => {
		expect(convertToHindi("mera email test@example.com hai")).toBe("मेरा ईमेल test@example.com है");
		expect(convertToHindi("dekho https://example.com/a")).toContain("https://example.com/a");
		expect(convertToHindi("mera PAN card")).toContain("PAN");
	});

	it("uses the picked spelling at one place or everywhere", () => {
		const words = tokenize("kam karo kam").filter((t) => t.word >= 0);
		expect(words).toHaveLength(3);
		expect(convertToHindi("kam karo kam", { picks: ["काम"] })).toBe(`काम करो ${first("kam")}`);
		expect(convertToHindi("kam karo kam", { everywhere: { kam: "काम" } })).toBe("काम करो काम");
	});

	it("joins back to the same text that was typed", () => {
		const text = "namaste, aap kaise hain? (theek) 10:30\n";
		expect(convertPieces(text).map((p) => p.typed).join("")).toBe(text);
	});
});

describe("picks while the text is edited", () => {
	it("keeps each pick with its own word", () => {
		expect([...carryPicks(["kam", "karo"], ["mera", "kam", "karo"], ["काम", undefined])]).toEqual([undefined, "काम", undefined]);
		expect([...carryPicks(["mera", "kam"], ["kam"], [undefined, "काम"])]).toEqual(["काम"]);
		expect(carryPicks(["kam"], ["kamal"], ["काम"])[0]).toBeUndefined();
	});
});

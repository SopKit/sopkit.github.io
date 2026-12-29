import { describe, expect, it } from "bun:test";
import {
	ABLE_BAKER,
	CHP_POLICE,
	DIGITS,
	LETTERS,
	chartDocument,
	checkQuizAnswer,
	decodeSpelling,
	makeQuiz,
	plainSay,
	renderSpelling,
	spell,
	syllables,
	type DigitStyle,
	type OutputStyle,
} from "@/lib/text/nato";

// Typed out from ICAO Annex 10 Volume II, Figure 5-1 (syllables in capitals
// here are the underlined, stressed ones).
const ICAO_FIGURE_5_1 = `
Alfa AL fah|Bravo BRAH voh|Charlie CHAR lee|Delta DELL tah|Echo ECK oh|Foxtrot FOKS trot|Golf golf|Hotel ho TELL
India IN dee ah|Juliett JEW lee ETT|Kilo KEY loh|Lima LEE mah|Mike mike|November no VEM ber|Oscar OSS cah|Papa pah PAH
Quebec keh BECK|Romeo ROW me oh|Sierra see AIR rah|Tango TANG go|Uniform YOU nee form|Victor VIK tah|Whiskey WISS key
X-ray ECKS ray|Yankee YANG key|Zulu ZOO loo`.trim().split(/[|\n]/);

const spaced = (text: string, digits: DigitStyle = "words") => renderSpelling(spell(text, { digits }), { style: "spaced" });

describe("official tables", () => {
	it("matches ICAO Figure 5-1 word by word, stress included", () => {
		const ours = LETTERS.map(
			(entry) => `${entry.word} ${syllables(entry.say[0]).map((part) => (part.stressed ? part.text : part.text.toLowerCase())).join(" ")}`,
		);
		expect(ours).toEqual(ICAO_FIGURE_5_1);
		expect(LETTERS.map((entry) => entry.char).join("")).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
		for (const entry of LETTERS) expect(entry.word[0]).toBe(entry.char);
	});

	it("matches the ICAO digit pronunciations in 5.2.1.4.3.1", () => {
		expect(DIGITS.map((entry) => plainSay(entry.say[0]))).toEqual(["ZE-RO", "WUN", "TOO", "TREE", "FOW-er", "FIFE", "SIX", "SEV-en", "AIT", "NIN-er"]);
	});

	it("matches the ITU figure code in Appendix 14", () => {
		expect(DIGITS.map((entry) => `${entry.itu} ${plainSay(entry.ituSay)}`)).toEqual([
			"Nadazero NAH-DAH-ZAY-ROH", "Unaone OO-NAH-WUN", "Bissotwo BEES-SOH-TOO", "Terrathree TAY-RAH-TREE", "Kartefour KAR-TAY-FOWER",
			"Pantafive PAN-TAH-FIVE", "Soxisix SOK-SEE-SIX", "Setteseven SAY-TAY-SEVEN", "Oktoeight OK-TOH-AIT", "Novenine NO-VAY-NINER",
		]);
	});

	it("has 26 words in each older alphabet, sharing four and two words with NATO", () => {
		for (const list of [ABLE_BAKER, CHP_POLICE]) {
			expect(list).toHaveLength(26);
			list.forEach((word, i) => expect(word[0]).toBe(LETTERS[i].char));
		}
		const shared = (list: string[]) => LETTERS.filter((entry, i) => list[i] === entry.word).map((entry) => entry.word);
		expect(shared(ABLE_BAKER)).toEqual(["Charlie", "Mike", "Victor", "X-ray"]);
		expect(shared(CHP_POLICE)).toEqual(["Victor", "X-ray"]);
	});
});

describe("spelling text out", () => {
	it("spells letters, digits and words", () => {
		expect(spaced("KL 72")).toBe("Kilo Lima / Seven Two");
		expect(spaced("349", "radio")).toBe("Tree Fower Niner");
		expect(spaced("349", "itu")).toBe("Terrathree Kartefour Novenine");
		expect(spaced("A3", "keep")).toBe("Alfa 3");
	});

	it("names punctuation, choosing the word for a dot by its place", () => {
		expect(spaced("118.5")).toBe("One One Eight Decimal Five");
		expect(spaced("a@b.in")).toBe("Alfa At Bravo Dot India November");
		expect(spaced("Go.")).toBe("Golf Oscar Stop");
		expect(renderSpelling(spell("a-b, c", { symbols: "skip" }), { style: "spaced" })).toBe("Alfa Bravo / Charlie");
		expect(renderSpelling(spell("a-b", { symbols: "keep" }), { style: "spaced" })).toBe("Alfa - Bravo");
	});

	it("offers one per line and 'as in' styles, with capitals announced", () => {
		expect(renderSpelling(spell("Hi 5"), { style: "lines" })).toBe("Hotel\nIndia\n\nFive");
		expect(renderSpelling(spell("Hi 5"), { style: "as-in" })).toBe("H as in Hotel\nI as in India\n\ndigit Five");
		expect(renderSpelling(spell("Hi"), { style: "as-in", capitals: true })).toBe("capital H as in Hotel\ni as in India");
	});

	it("spells accented letters plainly and keeps scripts it cannot spell", () => {
		expect(spaced("Zoë ß")).toBe("Zulu Oscar Echo / Sierra Sierra");
		const items = spell("मि 👩‍👧");
		expect(items.map((item) => [item.kind, item.char])).toEqual([["unknown", "मि"], ["space", " "], ["unknown", "👩‍👧"]]);
	});

	it("handles empty and blank input", () => {
		expect(spell("")).toEqual([]);
		expect(spell(" \n\t ")).toEqual([]);
		expect(decodeSpelling("  ")).toEqual({ text: "", corrections: [], unknown: [] });
	});
});

describe("reading code words back", () => {
	it("accepts common spellings, any case and loose separators", () => {
		for (const input of ["Alpha Juliet Whisky Xray", "ALFA, juliett; WHISKEY x-ray", "alfa-juliett-whiskey-x ray", "Alfa\nJuliette\nWhiskey\nX-Ray"]) {
			expect(decodeSpelling(input)).toEqual({ text: "AJWX", corrections: [], unknown: [] });
		}
		expect(decodeSpelling("wun too tree fower fife niner Zero").text).toBe("1234590");
		expect(decodeSpelling("A as in Alpha, B for Bravo").text).toBe("AB");
	});

	it("reads near misses and says what it assumed", () => {
		expect(decodeSpelling("novmber charly")).toEqual({
			text: "NC",
			corrections: [{ typed: "novmber", word: "November" }, { typed: "charly", word: "Charlie" }],
			unknown: [],
		});
	});

	it("reports words from other alphabets instead of guessing", () => {
		expect(decodeSpelling("Adam Boy Victor")).toEqual({ text: "[Adam][Boy]V", corrections: [], unknown: ["Adam", "Boy"] });
	});

	it("reverses every output style", () => {
		const text = "Kx7-Qm2 a.b@c, 3.5 (Zed)!";
		for (const style of ["lines", "spaced", "as-in"] as OutputStyle[]) {
			for (const digits of ["words", "radio", "itu", "keep"] as DigitStyle[]) {
				const result = decodeSpelling(renderSpelling(spell(text, { digits }), { style, capitals: true }));
				expect(result).toEqual({ text, corrections: [], unknown: [] });
			}
		}
	});

	it("keeps line breaks in the one-line style", () => {
		expect(decodeSpelling(spaced("AB\nCD 1")).text).toBe("AB\nCD 1");
	});
});

describe("quiz", () => {
	it("accepts correct words and slips, but not the raw letters", () => {
		expect(checkQuizAnswer("J", "juliet")).toEqual({ correct: true, misspelled: false, answer: "Juliett" });
		expect(checkQuizAnswer("KL72", "kilo lima seven too").correct).toBe(true);
		expect(checkQuizAnswer("F", "foxtrott")).toMatchObject({ correct: true, misspelled: true });
		expect(checkQuizAnswer("KL72", "KL72").correct).toBe(false);
		expect(checkQuizAnswer("K", "k").correct).toBe(false);
		expect(checkQuizAnswer("K", "king").correct).toBe(false);
	});

	it("asks ten different letters, or codes of two letters and two digits", () => {
		let n = 0;
		const random = () => (n = (n + 0.37) % 1);
		const letters = makeQuiz("letters", random);
		expect(new Set(letters).size).toBe(10);
		for (const code of makeQuiz("codes", random)) expect(code).toMatch(/^[A-Z]{2}\d{2}$/);
	});
});

describe("printable chart", () => {
	it("holds all 36 rows and loads nothing from outside", () => {
		const html = chartDocument();
		expect(html.match(/scope="row"/g)).toHaveLength(36);
		expect(html).not.toMatch(/https?:|<script/);
	});
});

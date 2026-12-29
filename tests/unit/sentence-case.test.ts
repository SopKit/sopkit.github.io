import { describe, expect, it } from "bun:test";
import { isMostlyCapitals, toSentenceCase } from "@/lib/text/case";
import { splitSentences } from "@/lib/text/sentences";

describe("sentence case", () => {
	it("repairs all-capitals text", () => {
		expect(toSentenceCase("PLEASE CALL ME. I AM IN ROOM 5. IS IT READY? YES!")).toBe("Please call me. I am in room 5. Is it ready? Yes!");
	});

	it("knows the word I, weekdays, months, titles and dotted abbreviations", () => {
		expect(toSentenceCase("I'LL MEET DR. RAO ON MONDAY 5 JANUARY AT 9 A.M. IN THE U.S. OFFICE.")).toBe(
			"I'll meet Dr. Rao on Monday 5 January at 9 a.m. in the U.S. office.",
		);
	});

	it("applies the list of kept words", () => {
		expect(toSentenceCase("NASA OPENS A NEW DELHI OFFICE", { keepWords: ["NASA", " New Delhi "] })).toBe("NASA opens a New Delhi office");
		// Only whole words match.
		expect(toSentenceCase("THE ITEM AND IT", { keepWords: ["IT"] })).toBe("The item and IT");
	});

	it("keeps deliberate capitals in mixed text, unless switched off", () => {
		expect(toSentenceCase("How NASA Tests The iPhone")).toBe("How NASA tests the iPhone");
		expect(toSentenceCase("How NASA Tests The iPhone", { keepCapitals: false })).toBe("How nasa tests the iphone");
		expect(isMostlyCapitals("How NASA Tests")).toBe(false);
	});

	it("undoes a caps-lock slip and capitalises accented letters", () => {
		expect(toSentenceCase("hELLO tHERE. école fermée")).toBe("Hello there. École fermée");
	});

	it("leaves punctuation, spacing and line breaks alone", () => {
		expect(toSentenceCase("“WAIT,”  SHE SAID.\n\n- FIRST ITEM\n- SECOND ITEM")).toBe("“Wait,”  she said.\n\n- First item\n- Second item");
	});
});

describe("sentence boundaries", () => {
	const split = (text: string) => splitSentences(text).map(({ start, end }) => text.slice(start, end));

	it("does not stop at abbreviations, initials, decimals or web addresses", () => {
		expect(split("Dr. Smith met J. K. Rao at 9 a.m. in Delhi. It cost 3.14 at example.com today.")).toEqual([
			"Dr. Smith met J. K. Rao at 9 a.m. in Delhi.",
			"It cost 3.14 at example.com today.",
		]);
		expect(split("See No. 5 and p. 3. Is that it?")).toEqual(["See No. 5 and p. 3.", "Is that it?"]);
	});

	it("stops at a.m. or p.m. when a new sentence follows", () => {
		expect(split("We left at 5 p.m. The bus was late.")).toEqual(["We left at 5 p.m.", "The bus was late."]);
	});

	it("carries on through quoted questions and trailing dots", () => {
		expect(split('"Really?" he asked. Well... maybe.')).toEqual(['"Really?" he asked.', "Well... maybe."]);
	});

	it("joins lines broken in the middle of a sentence, but not headings", () => {
		expect(split("This line was\nwrapped by a PDF.")).toHaveLength(1);
		expect(split("Chapter one\nIt was late.")).toHaveLength(2);
	});

	it("knows Hindi and Chinese full stops", () => {
		expect(split("यह एक वाक्य है। दूसरा वाक्य।")).toHaveLength(2);
		expect(split("你好。再见！")).toHaveLength(2);
	});
});

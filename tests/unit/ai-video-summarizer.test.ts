import { expect, test } from "bun:test";
import { cleanTranscript, pickSentences, splitSentences, topWords } from "../../src/lib/text/transcript-summary";

test("subtitle files lose their numbers, times and tags", () => {
	expect(cleanTranscript("1\n00:00:01,000 --> 00:00:03,000\n<i>Plants need light.</i>\n\n2\n00:00:03,000 --> 00:00:05,000\nIn 2024 we tested it.\n")).toBe("Plants need light. In 2024 we tested it.");
	expect(cleanTranscript("WEBVTT\n\n00:01.000 --> 00:02.000\nHello there\nHello there")).toBe("Hello there");
	expect(cleanTranscript("0:12 First point\n[1:02:10] Second point")).toBe("First point Second point");
});

test("a decimal point does not end a sentence", () => {
	expect(splitSentences("The rate is 3.5 percent now. It was higher last year.")).toEqual(["The rate is 3.5 percent now.", "It was higher last year."]);
});

test("picks the sentences about the subject and keeps their order and words", () => {
	const text = "Welcome back to my channel everyone. Solar panels lose power when they get hot. My dog is sleeping next to me. Cooling the solar panels with water raised the power by a tenth. Thanks for watching, bye for now.";
	expect(pickSentences(text, 2)).toEqual(["Solar panels lose power when they get hot.", "Cooling the solar panels with water raised the power by a tenth."]);
	expect(topWords(text, 3)).toEqual([{ word: "solar", times: 2 }, { word: "panels", times: 2 }, { word: "power", times: 2 }]);
});

test("gives nothing for an empty text", () => {
	expect(pickSentences("", 3)).toEqual([]);
});

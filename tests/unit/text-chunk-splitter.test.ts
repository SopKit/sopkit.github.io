import { describe, expect, test } from "bun:test";
import { countTokens } from "gpt-tokenizer/encoding/o200k_base";
import { type ChunkOptions, countCharacters, countWords, splitText } from "../../src/lib/ai/chunks";

const words = (amount: number) => Array.from({ length: amount }, (_, index) => `w${index}`).join(" ");
const english = `${"The kiln reached cone six at noon. Asha wrote the time in her log! Did the glaze run? ".repeat(8)}\n\n`.repeat(6);
const hindi = "नमस्ते दुनिया। आज मौसम अच्छा है और बाज़ार खुला है। ".repeat(60);
const chinese = "今天天气很好。我们去公园散步，然后喝茶。".repeat(60);
const code = 'export const average = (list: number[]) => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);\n'.repeat(40);
const oneWord = `https://example.com/${"abcdef0123456789".repeat(80)}`;

/** Every character that is not white space is in some chunk, and the chunks are in order. */
function covers(text: string, options: ChunkOptions) {
	const chunks = splitText(text, options);
	let end = 0;
	for (const chunk of chunks) {
		expect(text.slice(chunk.start, chunk.end)).toBe(chunk.text);
		if (chunk.start > end) expect(text.slice(end, chunk.start).trim()).toBe("");
		expect(chunk.end).toBeGreaterThan(end);
		end = chunk.end;
	}
	expect(text.slice(end).trim()).toBe("");
	return chunks;
}

describe("text chunk splitter", () => {
	test("no chunk passes the size and nothing is lost, in every unit and script", () => {
		for (const text of [english, hindi, chinese, code, oneWord, `${oneWord} ${english}`])
			for (const count of [countTokens, countCharacters, countWords])
				for (const keep of ["paragraphs", "sentences", "words"] as const)
					for (const [size, overlap] of [[80, 0], [80, 40], [33, 7]]) {
						const chunks = covers(text, { size, overlap, keep, count });
						for (const chunk of chunks) expect(count(chunk.text)).toBeLessThanOrEqual(size);
					}
	}, 60_000);
	test("cuts by words with the overlap that was asked for", () => {
		const chunks = splitText(words(25), { size: 10, overlap: 3, keep: "words", count: countWords });
		expect(chunks.map((chunk) => chunk.text.split(" ").map((word) => Number(word.slice(1))))).toEqual([[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [7, 8, 9, 10, 11, 12, 13, 14, 15, 16], [14, 15, 16, 17, 18, 19, 20, 21, 22, 23], [21, 22, 23, 24]]);
	});
	test("ends at a blank line, then at a sentence", () => {
		const text = `${words(12)}.\n\n${words(12)}.`;
		expect(splitText(text, { size: 20, overlap: 0, keep: "paragraphs", count: countWords }).map((chunk) => chunk.size)).toEqual([12, 12]);
		expect(splitText(`${words(8)}. ${words(8)}.`, { size: 12, overlap: 0, keep: "sentences", count: countWords }).map((chunk) => chunk.size)).toEqual([8, 8]);
		expect(splitText(`${words(8)}. ${words(8)}.`, { size: 12, overlap: 0, keep: "words", count: countWords }).map((chunk) => chunk.size)).toEqual([12, 4]);
	});
	test("short and empty text", () => {
		expect(splitText("One line.", { size: 100, overlap: 10, keep: "paragraphs", count: countWords })).toEqual([{ text: "One line.", start: 0, end: 9, size: 2 }]);
		expect(splitText("  \n", { size: 100, overlap: 10, keep: "paragraphs", count: countWords })).toEqual([]);
	});
	test("sizes that cannot work are refused", () => {
		const base = { keep: "words" as const, count: countWords };
		expect(() => splitText("a", { ...base, size: 5, overlap: 0 })).toThrow("at least 10");
		expect(() => splitText("a", { ...base, size: 100, overlap: 60 })).toThrow("half");
		expect(() => splitText("a", { ...base, size: Number.NaN, overlap: 0 })).toThrow("whole number");
	});
	test("an emoji family is not cut apart", () => {
		const family = "👨‍👩‍👧‍👦";
		for (const chunk of splitText(family.repeat(60), { size: 40, overlap: 0, keep: "words", count: countCharacters })) expect(chunk.text.length % family.length).toBe(0);
	});
});

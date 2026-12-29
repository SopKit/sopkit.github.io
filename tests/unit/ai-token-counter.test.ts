import { describe, expect, test } from "bun:test";
import { countTokens } from "../../src/lib/engines/token-counter.js";

const count = async (input: string, encoding: string, more = {}) => {
	const [item] = await countTokens({ input, encoding, ...more });
	return { ...JSON.parse(await item.blob.text()), summary: item.text };
};

describe("token counter", () => {
	// https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken
	test("matches the counts OpenAI publishes", async () => {
		for (const [text, p50k, cl100k, o200k] of [["antidisestablishmentarianism", 5, 6, 6], ["2 + 2 = 4", 5, 7, 7], ["お誕生日おめでとう", 14, 9, 8]] as const) {
			expect((await count(text, "p50k_base")).tokenCount).toBe(p50k);
			expect((await count(text, "cl100k_base")).tokenCount).toBe(cl100k);
			expect((await count(text, "GPT-4o (o200k_base)")).tokenCount).toBe(o200k);
		}
	});
	test("token ids match tiktoken's own test", async () => {
		expect((await count("hello world", "cl100k_base", { includeIds: true })).tokenIds).toEqual([15339, 1917]);
	});
	test("cost, words and empty text", async () => {
		const result = await count("hello world", "o200k_base", { price: "2.50" });
		expect(result).toMatchObject({ tokenCount: 2, words: 2, characters: 11, cost: 0.000005 });
		expect(result.summary).toContain("0.000005");
		expect((await count("", "o200k_base")).tokenCount).toBe(0);
		expect(count("a", "o200k_base", { price: "$2" })).rejects.toThrow("plain number");
	});
	test("special-token spellings are counted as text", async () => {
		expect((await count("<|endoftext|>", "cl100k_base")).tokenCount).toBeGreaterThan(1);
	});
});

import { describe, expect, it } from "bun:test";
import { matchingWords, pickWords, poolSize, type WordRequest } from "@/lib/random/words";

const ask = (change: Partial<WordRequest>) => pickWords({ kind: "any", count: "10", startsWith: "", length: "any", letterCase: "lower", ...change });
const words = (change: Partial<WordRequest>) => {
	const result = ask(change);
	if ("error" in result) throw new Error(result.error);
	return result.words;
};

describe("random words", () => {
	it("lists each word once, in lower case", () => {
		const all = matchingWords({ kind: "any", startsWith: "", length: "any" });
		expect(new Set(all).size).toBe(all.length);
		expect(all.every((w) => /^[a-z]+$/.test(w))).toBe(true);
		expect(poolSize("noun") + poolSize("verb") + poolSize("adjective")).toBe(all.length);
	});
	it("never repeats a word in one list", () => {
		const list = words({ count: "100" });
		expect(new Set(list).size).toBe(100);
	});
	it("applies the filters together", () => {
		for (const w of words({ kind: "noun", startsWith: "S", length: "5-6", count: "8" })) expect(w).toMatch(/^s[a-z]{4,5}$/);
		for (const w of words({ length: "9+", count: "20" })) expect(w.length).toBeGreaterThanOrEqual(9);
		expect(words({ startsWith: "zeb", letterCase: "upper" })).toEqual(["ZEBRA"]);
		expect(words({ startsWith: "zeb", letterCase: "capital" })).toEqual(["Zebra"]);
	});
	it("explains empty and wrong requests", () => {
		expect(ask({ startsWith: "x" })).toHaveProperty("error");
		expect(ask({ count: "0" })).toHaveProperty("error");
		expect(ask({ count: "101" })).toHaveProperty("error");
	});
});

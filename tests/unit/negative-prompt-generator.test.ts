import { describe, expect, test } from "bun:test";
import { buildNegative, UNWANTED, UNWANTED_PRESETS, withoutWording } from "../../src/lib/ai/image-prompt";

describe("negative prompt", () => {
	test("one list, three ways to write it", () => {
		expect(buildNegative(["text", "blurry", "text"], "sd")).toBe("text, blurry");
		expect(buildNegative(["text", "blurry"], "midjourney")).toBe("--no text, blurry");
		expect(buildNegative(["bad hands", "extra fingers", "blurry", "own"], "flux")).toBe("natural hands with five fingers, sharp focus throughout");
		expect(withoutWording(["blurry", "own"])).toEqual(["own"]);
		expect(buildNegative([], "midjourney")).toBe("");
	});
	test("every preset term is in the lists", () => {
		const known = UNWANTED.flatMap((group) => group.terms.map(({ term }) => term));
		for (const { terms } of UNWANTED_PRESETS) for (const term of terms) expect(known).toContain(term);
		expect(new Set(known).size).toBe(known.length);
	});
});

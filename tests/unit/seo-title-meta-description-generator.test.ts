import { describe, expect, test } from "bun:test";
import { draftDescriptions, type DraftInput, draftTitles, PAGE_TYPES, titleCase } from "@/lib/seo-tools/title-drafts";

const empty: DraftInput = { type: "howto", topic: "", other: "", detail: "", contents: "", place: "", count: "" };

describe("seo-title-meta-description-generator", () => {
	test("nothing typed, nothing drafted", () => {
		expect(draftTitles(empty)).toEqual([]);
		expect(draftDescriptions(empty)).toEqual([]);
	});
	test("title case keeps words that already have capitals", () => {
		expect(titleCase("fix an iPhone with no sound")).toBe("Fix an iPhone with No Sound");
	});
	test("drafts hold only the visitor's words and never claim best, free or a year", () => {
		for (const type of PAGE_TYPES) {
			const input = { ...empty, type: type.value, topic: type.topicExample, detail: type.detailExample, contents: type.contentsExample, other: "electric geyser" };
			const drafts = [...draftTitles(input), ...draftDescriptions(input)];
			expect(drafts.length).toBeGreaterThanOrEqual(4);
			for (const draft of drafts) expect(draft).not.toMatch(/\b(best|free|ultimate|top|20\d\d|sopkit)\b/i);
			expect(new Set(drafts).size).toBe(drafts.length);
		}
	});
	test("a comparison names both options", () => {
		expect(draftTitles({ ...empty, type: "compare", topic: "gas geyser", other: "electric geyser" })[0]).toBe("Gas Geyser vs Electric Geyser");
	});
});

import { describe, expect, test } from "bun:test";
import { domainIdeas, domainWords, isValidLabel, SHAPES } from "@/lib/business/domain-ideas";

const all = SHAPES.map((s) => s.value);

describe("domain-name-generator", () => {
	test("spaces, ampersands, apostrophes and accents become a valid label", () => {
		expect(domainWords("My Shop & Co").words).toEqual(["my", "shop", "and", "co"]);
		expect(domainWords("Joe's Café").words).toEqual(["joes", "cafe"]);
		expect(domainWords("https://www.green-tea.com").words).toEqual(["green", "tea", "com"]);
	});
	test("every idea is a label a registrar accepts", () => {
		for (const entry of ["green tea", "My Shop & Co", "3d", "a", "x".repeat(70), "--tea--", "Ünal Büro"]) {
			for (const { label } of domainIdeas(entry, all, 63).ideas) expect(isValidLabel(label)).toBe(true);
		}
	});
	test("shapes for two words", () => {
		const labels = domainIdeas("green tea", all, 63).ideas.map((i) => i.label);
		expect(labels.slice(0, 3)).toEqual(["greentea", "teagreen", "green-tea"]);
		expect(labels).toContain("getgreentea");
		expect(labels).toContain("greenteahq");
	});
	test("words already present are not added again and the length limit holds", () => {
		const ideas = domainIdeas("my shop", all, 10).ideas;
		expect(ideas.some((i) => i.label.startsWith("mymy") || i.label.endsWith("shopshop"))).toBe(false);
		expect(ideas.every((i) => i.label.length <= 10)).toBe(true);
	});
	test("a doubled letter at the join is noted", () => {
		expect(domainIdeas("press shop", ["exact"], 63).ideas[0].notes[0]).toContain('"s" twice');
		expect(domainIdeas("press shop", ["hyphen"], 63).ideas[0].notes).toEqual([]);
	});
	test("other scripts are explained", () => {
		expect(domainIdeas("चाय", all, 63).message).toContain("Latin letters");
		expect(domainIdeas("चाय tea", all, 63).message).toContain("Left out");
	});
	test("label rules", () => {
		for (const bad of ["-a", "a-", "ab--c", "a_b", "", "a".repeat(64)]) expect(isValidLabel(bad)).toBe(false);
		for (const good of ["a", "a".repeat(63), "3m", "a-b"]) expect(isValidLabel(good)).toBe(true);
	});
});

import { describe, expect, test } from "bun:test";
import { fillTemplate, PROMPT_PRESETS, templateVariables } from "../../src/lib/ai/prompt-template";

describe("prompt templates", () => {
	test("finds each variable once, in any script", () => {
		expect(templateVariables("{{a}} {{ b-c }} {{a}} {{विषय}} {single} {{}}")).toEqual(["a", "b-c", "विषय"]);
	});
	test("values arrive as typed", () => {
		expect(fillTemplate("Cost {{a}} for {{b}}.", { a: "$& and $$5 {{b}}", b: "tea" })).toBe("Cost $& and $$5 {{b}} for tea.");
	});
	test("empty values show as a name in brackets", () => {
		expect(fillTemplate("For {{target_audience}}", { target_audience: " " })).toBe("For [Target audience]");
	});
	test("every example fills its whole template", () => {
		for (const { template, example } of PROMPT_PRESETS) {
			expect(templateVariables(template).sort()).toEqual(Object.keys(example).sort());
			expect(fillTemplate(template, example)).not.toMatch(/\{\{/);
		}
	});
});

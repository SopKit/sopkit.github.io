import { describe, expect, test } from "bun:test";
import { buildXmlPrompt, closesEarly, readXmlPrompt } from "../../src/lib/ai/xml-prompt";

describe("XML prompt formatter", () => {
	test("wraps filled parts and skips empty ones", () => {
		expect(buildXmlPrompt([{ tag: "document", text: " Tea \n" }, { tag: "examples", text: " " }, { tag: "instructions", text: "Sum up" }])).toBe("<document>\nTea\n</document>\n\n<instructions>\nSum up\n</instructions>");
		expect(() => buildXmlPrompt([{ tag: "my tag", text: "x" }])).toThrow("tag name");
		expect(closesEarly({ tag: "document", text: "a </document> b" })).toBe(true);
	});
	test("nested tags, attributes and line numbers", () => {
		const { tree, problems, outside } = readXmlPrompt('<documents>\n<document index="1">\nTea\n</document>\n</documents>\nSum up');
		expect(problems).toEqual([]);
		expect(tree[0].children[0]).toMatchObject({ name: "document", line: 2, snippet: "Tea" });
		expect(outside).toBe(6);
	});
	test("same-name nesting", () => {
		expect(readXmlPrompt("<a>1<a>2</a>3</a>").problems).toEqual([]);
	});
	test("unclosed, crossed and stray tags are reported", () => {
		expect(readXmlPrompt("<a><b>x</a> <c>y").problems).toEqual(["Line 1: <b> is not closed before </a> on line 1.", "Line 1: <c> is never closed."]);
		expect(readXmlPrompt("x\n</b>").problems).toEqual(["Line 2: </b> closes a tag that was never opened."]);
		expect(readXmlPrompt("<Task>x</task>").problems[0]).toContain("capitals count");
	});
	test("comparisons, code and comments are not tags", () => {
		expect(readXmlPrompt("if a < b and c > d\n`<div>`\n```html\n<p>\n```\n<!-- <x> -->")).toEqual({ tree: [], problems: [], outside: 18 });
	});
});

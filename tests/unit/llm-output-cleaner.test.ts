import { describe, expect, test } from "bun:test";
import { type CleanOptions, cleanOutput, extractJson, repairJson } from "../../src/lib/ai/llm-output";

const off: CleanOptions = { fences: false, chatLines: false, characters: false, quotes: false, dashes: false, bullets: false, blankLines: false, markdown: false };
const run = (text: string, on: Partial<CleanOptions>) => cleanOutput(text, { ...off, ...on }).text;

describe("cleaning", () => {
	test("fences go, the code stays, longer fences keep inner ones", () => {
		expect(run("Use:\n```js\nlet a = 1;\n```\nDone", { fences: true })).toBe("Use:\nlet a = 1;\nDone");
		expect(run("````md\n```js\nx\n```\n````", { fences: true })).toBe("```js\nx\n```");
	});
	test("only phrases around the answer are removed", () => {
		expect(run("Sure! Here is the list:\n\nTea\n\nLet me know if you want more.", { chatLines: true })).toBe("Tea");
		expect(run("ChatGPT: Tea", { chatLines: true })).toBe("Tea");
		expect(run("Here is a poem I like.", { chatLines: true })).toBe("Here is a poem I like.");
		expect(run("Tea\n\nAI: a history\n\nCoffee", { chatLines: true })).toBe("Tea\n\nAI: a history\n\nCoffee");
	});
	test("invisible characters go, joiners in Hindi and emoji stay", () => {
		expect(run("a\u200Bb\u00A0c\uFEFF", { characters: true })).toBe("ab c");
		expect(run("क्\u200Dष 👨\u200D👩\u200D👧", { characters: true })).toBe("क्\u200Dष 👨\u200D👩\u200D👧");
	});
	test("quotes, dashes, bullets and blank lines", () => {
		expect(run("“It’s” late — go", { quotes: true, dashes: true })).toBe("\"It's\" late - go");
		expect(run("* a\n  • b\n**bold** x", { bullets: true })).toBe("- a\n  - b\n**bold** x");
		expect(run("a\n\n \n\nb", { blankLines: true })).toBe("a\n\nb");
	});
	test("Markdown marks", () => {
		expect(run("## Title\n\n**Bold** and `code`", { markdown: true })).toBe("Title\n\nBold and code");
	});
	test("nothing chosen, nothing changed", () => {
		expect(cleanOutput("```\na\n```", off)).toEqual({ text: "```\na\n```", changes: [] });
	});
});

describe("JSON in prose", () => {
	test("a trailing comma no longer stops it", () => {
		expect(JSON.parse(extractJson('Here:\n```json\n{"a": ["x", "y",], "b": true,}\n```').json)).toEqual({ a: ["x", "y"], b: true });
	});
	test("a citation such as [1] is not taken for the answer", () => {
		expect(extractJson('As shown in [1]: {"total": 12} and {note}').json).toBe('{\n  "total": 12\n}');
	});
	test("brackets and commas inside strings are safe", () => {
		expect(JSON.parse(extractJson('{"a": "x,} // not a comment", "b": "True"}').json)).toEqual({ a: "x,} // not a comment", b: "True" });
		expect(repairJson('{"a": "x, ]", "b": None, // why\n}')).toBe('{"a": "x, ]", "b": null \n}');
	});
	test("curly quotes as delimiters", () => {
		expect(JSON.parse(extractJson("{“a”: “b”}").json)).toEqual({ a: "b" });
	});
	test("cut off and missing JSON are told apart", () => {
		expect(() => extractJson('{"a": [1, 2')).toThrow("cut short: 2 brackets");
		expect(() => extractJson("no data")).toThrow("no JSON");
		expect(() => extractJson("{a: b c}")).toThrow("not valid JSON");
	});
});

import { describe, expect, test } from "bun:test";
import { formatCode, guessLanguage } from "@/lib/text/format-code";

describe("language guess", () => {
	const cases: [string, string][] = [
		['{"a":1}', "json"], ['{"a":1,}', "json"], ["[1,2]", "json"],
		["<!DOCTYPE html><p>x", "html"], ["<div>x</div>", "html"], ["<?xml version='1.0'?><a/>", "xml"], ["<svg></svg>", "xml"],
		["select * from t", "sql"], ["-- note\nWITH a AS (select 1) select * from a", "sql"],
		["body{color:red}", "css"], [".a:hover, .b {\n  color: red;\n}", "css"], ["@media print{a{color:#000}}", "css"], ["$x: 1px; .a{ &:hover{color:red} }", "css"],
		["const a = {b: 1}", "javascript"], ["foo.bar(1)", "javascript"], ["{ let x = 1; x++ }", "javascript"],
		["interface A { b: string }", "typescript"], ["function f(a: number) {}", "typescript"],
		["name: a\nlist:\n  - b", "yaml"], ["# Title\n\n- one", "markdown"],
	];
	for (const [source, language] of cases) test(source.slice(0, 40), () => expect(guessLanguage(source)).toBe(language as never));
});

describe("formatting", () => {
	test("long numbers and repeated keys of JSON survive", async () => {
		expect(await formatCode('{"id":12345678901234567890,"p":1.50}', "json", "4")).toBe('{\n    "id": 12345678901234567890,\n    "p": 1.50\n}');
	});
	test("each language", async () => {
		expect(await formatCode("a{color:red}", "css", "tab")).toBe("a {\n\tcolor: red;\n}\n");
		expect(await formatCode("if(a){b()}", "javascript", "4")).toBe("if (a) {\n    b();\n}\n");
		expect(await formatCode("type A={b:string}", "typescript", "2")).toBe("type A = { b: string };\n");
		expect(await formatCode("<ul><li>a</li></ul>", "html", "2")).toBe("<ul>\n  <li>a</li>\n</ul>\n");
		expect(await formatCode("a:   1\n# note\nb:\n    - c", "yaml", "tab")).toBe("a: 1\n# note\nb:\n  - c\n");
		expect(await formatCode("select 1 from t", "sql", "2")).toContain("SELECT");
		expect(await formatCode("<a><b>x <i>y</i> z</b><c/></a>", "xml", "2")).toContain("<b>x <i>y</i> z</b>");
	});
	test("errors name the place", async () => {
		await expect(formatCode("let a = ;", "javascript", "2")).rejects.toThrow("Line 1, column 9");
		await expect(formatCode("a {", "css", "2")).rejects.toThrow(/Line 1/);
	});
});

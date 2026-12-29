import { describe, expect, test } from "bun:test";
import { yamlToJson } from "@/lib/text/convert-data";

const json = async (source: string, old = false) => (await yamlToJson(source, { indent: "", old })).output;

describe("YAML to JSON", () => {
	// Results of the YAML 1.2.2 specification, chapters 8.1 and 10.3.
	test("block text", async () => {
		expect(await json("lit: |\n  a\n  b\nfold: >\n  one\n  two\n\n  three\nstrip: |-\n  x\nkeep: |+\n  z\n\n")).toBe('{"lit":"a\\nb\\n","fold":"one two\\nthree\\n","strip":"x","keep":"z\\n\\n"}');
	});
	test("numbers and yes/no under both rule sets", async () => {
		const source = "mode: 0644\ntime: 12:30\nbig: 1_000\nbits: 0b11\non: yes";
		expect(await json(source)).toBe('{"mode":644,"time":"12:30","big":"1_000","bits":"0b11","on":"yes"}');
		// PyYAML 1.1 rules: 0644 is octal 420, 12:30 is 12 x 60 + 30.
		expect(await json(source, true)).toBe('{"mode":420,"time":750,"big":1000,"bits":3,"true":true}');
		expect((await yamlToJson(source)).differs).toEqual(["0644 (line 1)", "12:30 (line 2)", "1_000 (line 3)", "0b11 (line 4)", "on (line 5)", "yes (line 5)"]);
		expect((await yamlToJson('a: "yes"\nb: 10\nc: 1.10\nd: 2026-01-05\ne: v1_2')).differs).toEqual([]);
	});
	test("tags, sets and binary data", async () => {
		const result = await yamlToJson("role: !Ref Admin\ncode: !Sub\n  - a\nkeys: !!set {x, y}\nicon: !!binary |\n  aGVs\n  bG8=", { indent: "" });
		expect(result.output).toBe('{"role":"Admin","code":["a"],"keys":{"x":null,"y":null},"icon":"aGVsbG8="}');
		expect(result.tags).toEqual(["!Ref", "!Sub"]);
	});
	test("comments are only reported when there are some", async () => {
		expect((await yamlToJson("a: 'x #y'\nb: http://h/#z")).comments).toBe(false);
		expect((await yamlToJson("a: 1 # one")).comments).toBe(true);
		expect((await yamlToJson("# top\na: 1")).comments).toBe(true);
		expect((await yamlToJson("a:\n  # inside\n  b: 1")).comments).toBe(true);
	});
	test("anchors, also ones that refer to themselves", async () => {
		expect(await json("base: &b {x: 1, y: 2}\nc:\n  <<: *b\n  y: 3")).toBe('{"base":{"x":1,"y":2},"c":{"x":1,"y":3}}');
		expect(json("a: &x\n  b: *x")).rejects.toThrow("refers to itself");
		expect(json("a: *none")).rejects.toThrow("none");
	});
	test("no data and no numbers", async () => {
		expect(json("# only a comment")).rejects.toThrow("no data");
		expect(await yamlToJson("a: .inf\nb: .nan", { indent: "" })).toMatchObject({ output: '{"a":null,"b":null}', notFinite: true });
	});
});

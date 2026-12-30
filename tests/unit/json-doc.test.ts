import { describe, expect, test } from "bun:test";
import { cellText, checkJson, isLosslessNumber, pathText, readJson, repeatedKeysNote, reprint, writeJson } from "@/lib/text/json-doc";

describe("checkJson", () => {
	test("valid documents, with counts", () => {
		expect(checkJson('{"a":[1,{"b":null}],"c":"x"}')).toMatchObject({ valid: true, problems: [], duplicates: [], objects: 2, arrays: 1, keys: 3, values: 3, depth: 3 });
		for (const good of ["0", '"x"', "null", "[]", "\ufeff{}", "-1.5e+3"]) expect(checkJson(good).valid).toBe(true);
	});
	test("line and column of common slips", () => {
		const first = (source: string) => {
			const { valid, problems } = checkJson(source);
			expect(valid).toBe(false);
			const { line, column, message } = problems[0];
			return `${line}:${column} ${message}`;
		};
		expect(first('{\n  "a": 1,\n}')).toBe("3:1 There is a comma before this bracket. The last item must not have one.");
		expect(first('{\n  "a": 1\n  "b": 2\n}')).toBe("3:3 A comma is missing before this value.");
		expect(first("{'a': 1}")).toContain("1:2 Strings and keys need straight double quotes");
		expect(first('{“a”: 1}')).toContain("curly quotes");
		expect(first('{"a": True}')).toBe("1:7 True is Python. JSON writes true.");
		expect(first('{"a": NaN}')).toContain("NaN has no form in JSON");
		expect(first('// x\n{}')).toContain("Comments are not allowed");
		expect(first('{"a": 1} {}')).toContain("1:10 The document already ended");
		expect(first('["C:\\path"]')).toContain("backslash sequence");
	});
	test("whatever JSON.parse refuses is refused", () => {
		for (const bad of ["", "[1,]", "[01]", "[1.]", "[.5]", "[+1]", '["\t"]', "[1", '{"a"}', "{,}", "[1 2]", "nul", '["\\x"]', "[-]", "[1e]"]) {
			expect([bad, checkJson(bad).valid]).toEqual([bad, false]);
		}
	});
	test("repeated keys are reported with a path", () => {
		const { valid, duplicates } = checkJson('{"a":{"id":1,\n"id":2}}');
		expect(valid).toBe(true);
		expect(duplicates).toEqual([{ key: "id", path: "$.a.id", line: 2, column: 1, offset: 14 }]);
	});
	test("very deep nesting does not crash", () => {
		const deep = "[".repeat(200_000) + "]".repeat(200_000);
		expect(typeof checkJson(deep).valid).toBe("boolean");
	});
});

describe("numbers survive", () => {
	const source = '{"id":12345678901234567890,"price":1.10,"n":42,"tiny":1e-7,"big":1E400}';
	test("read and write", () => {
		const value = readJson(source) as Record<string, unknown>;
		expect(value.n).toBe(42);
		expect(isLosslessNumber(value.id)).toBe(true);
		expect(writeJson(value)).toBe(source);
		expect(cellText(value.id)).toBe("12345678901234567890");
	});
	test("errors name the place", () => {
		expect(() => readJson('{"a":1,}')).toThrow("Line 1, column 8: There is a comma before this bracket.");
		expect(() => readJson(" ")).toThrow("Enter some JSON first.");
	});
	test("the last of two equal keys counts", () => {
		expect(readJson('{"a":1,"a":2}')).toEqual({ a: 2 });
	});
});

describe("reprint", () => {
	test("only the space changes", () => {
		const source = '{"a" : [ 1.0,{} , [] ,"x, {y}: \\"z\\" \\u00e9"],"a":12345678901234567890}';
		expect(reprint(source, "  ")).toBe('{\n  "a": [\n    1.0,\n    {},\n    [],\n    "x, {y}: \\"z\\" \\u00e9"\n  ],\n  "a": 12345678901234567890\n}');
		expect(reprint(reprint(source, "\t"), "")).toBe('{"a":[1.0,{},[],"x, {y}: \\"z\\" \\u00e9"],"a":12345678901234567890}');
	});
	test("matches JSON.stringify on ordinary data", () => {
		const value = { a: [1, 2, { b: "ü\n", c: [] }], d: {}, e: null, f: [[true, false]] };
		expect(reprint(JSON.stringify(value), "  ")).toBe(JSON.stringify(value, null, 2));
		expect(reprint(JSON.stringify(value, null, 4), "")).toBe(JSON.stringify(value));
	});
	test("a large file is quick", () => {
		const big = JSON.stringify(Array.from({ length: 50_000 }, (_, id) => ({ id, name: `Name ${id}`, tags: ["a", "b"] })));
		const start = performance.now();
		expect(reprint(reprint(big, "  "), "")).toBe(big);
		expect(performance.now() - start).toBeLessThan(3000);
	});
});

test("paths", () => expect(pathText(["items", 0, "first name", "x"])).toBe('$.items[0]["first name"].x'));

test("repeated keys are named", () => {
	expect(repeatedKeysNote('{"a":1,"b":{"x":1,"x":2},\n"a":3}', "Only the last is kept.")).toBe("Repeated keys: $.b.x (line 1), $.a (line 2). Only the last is kept.");
	expect(repeatedKeysNote('[{"a":1},{"a":2}]', "")).toBe("");
});

test("numbers that would be rounded are named", () => {
	const { rounded } = checkJson('{"id":9007199254740993,"big":12345678901234567890,\n"ok":24.50,"e":1.5E10,"p":0.1,"c":3.14159265358979,"over":1e999,"z":-0.0,"n":1000000000000000000000}');
	expect(rounded.map(({ text, read, line }) => [text, read, line])).toEqual([["9007199254740993", "9007199254740992", 1], ["12345678901234567890", "12345678901234567000", 1], ["1e999", "Infinity", 2]]);
});

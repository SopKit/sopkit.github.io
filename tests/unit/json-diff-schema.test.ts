import { describe, expect, test } from "bun:test";
import { diffJson, diffReport } from "@/lib/text/json-diff";
import { jsonToSchema } from "@/lib/text/json-types";

const options = { draft: "2020-12" as const, required: true, closed: false, formats: true };

describe("JSON differences", () => {
	test("by path, whatever the key order", () => {
		expect(diffReport(diffJson('{"a":1,"b":{"c d":[1,2]},"z":0}', '{"z":0,"b":{"c d":[1,3,4]},"n":null}'))).toBe('- $.a: 1\n~ $.b["c d"][1]: 2 -> 3\n+ $.b["c d"][2]: 4\n+ $.n: null');
	});
	test("numbers by value, long ones exactly", () => {
		expect(diffJson('{"a":1.0,"b":100,"c":0}', '{"a":1,"b":1e2,"c":-0}')).toEqual([]);
		expect(diffJson("[12345678901234567890]", "[12345678901234567891]")).toHaveLength(1);
		expect(diffJson('{"a":1}', '{"a":"1"}')[0].kind).toBe("changed");
	});
	test("plain values and other kinds at the top", () => {
		expect(diffJson("0", "false")).toEqual([{ kind: "changed", path: "$", before: "0", after: "false" }]);
		expect(diffJson("[]", "{}")).toHaveLength(1);
		expect(diffJson("null", "null")).toEqual([]);
		expect(() => diffJson("{", "{}")).toThrow("First JSON");
	});
	test("lists by a field, or in any order", () => {
		const a = '[{"id":1,"v":"x"},{"id":2,"v":"y"}]';
		const b = '[{"id":2,"v":"y2"},{"id":1,"v":"x"},{"id":3}]';
		expect(diffReport(diffJson(a, b, { matchBy: "id" }))).toBe('~ $[1].v: "y" -> "y2"\n+ $[2]: {"id":3}');
		expect(diffJson("[1,2,2]", "[2,1,2]", { ignoreOrder: true })).toEqual([]);
		expect(diffReport(diffJson("[1,2,2]", "[2,1]", { ignoreOrder: true }))).toBe("- $[2]: 2");
	});
});

describe("schema from examples", () => {
	test("all items of a list count", () => {
		const schema = JSON.parse(jsonToSchema('[{"id":1,"at":"2026-01-15","s":9.5},{"id":2,"at":"2026-02-03","s":8,"n":null},{"id":3,"at":"2026-02-03","s":1,"n":"x"}]', options));
		expect(schema).toEqual({ $schema: "https://json-schema.org/draft/2020-12/schema", type: "array", items: { type: "object", properties: { id: { type: "integer" }, at: { type: "string", format: "date" }, s: { type: "number" }, n: { type: ["null", "string"] } }, required: ["id", "at", "s"] } });
	});
	test("plain values, empty lists, mixed lists and options", () => {
		expect(JSON.parse(jsonToSchema("true", options)).type).toBe("boolean");
		expect(JSON.parse(jsonToSchema("[]", options))).toEqual({ $schema: options.draft && "https://json-schema.org/draft/2020-12/schema", type: "array" });
		expect(JSON.parse(jsonToSchema('[{"a":1},[2]]', options)).items.anyOf).toHaveLength(2);
		expect(JSON.parse(jsonToSchema('{"a":"a@b.co"}', { draft: "draft-04", required: false, closed: true, formats: true }))).toEqual({ $schema: "http://json-schema.org/draft-04/schema#", type: "object", properties: { a: { type: "string", format: "email" } }, additionalProperties: false });
	});
});

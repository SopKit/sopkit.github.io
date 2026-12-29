import { describe, expect, test } from "bun:test";
import { jsonFormats } from "@/lib/engines/json-formats.js";
import { data } from "@/lib/engines/data.js";

type Item = { name: string; text?: string };
const tools = data as unknown as Record<string, { fields?: { name: string; default?: unknown }[]; run: (values: Record<string, unknown>) => Promise<Item[] | string> }>;
const run = async (id: string, values: Record<string, unknown> = {}) => {
	const preset = Object.fromEntries((tools[id].fields ?? []).map((field) => [field.name, field.default ?? ""]));
	return tools[id].run({ ...preset, ...values });
};
const check = async (document: unknown, schema: unknown) => ((await run("json-schema-validator", { input: JSON.stringify(document), schema: JSON.stringify(schema) })) as Item[])[0].text?.split("\n");

describe("JSON Schema faults in words", () => {
	test("says what is wrong and where", async () => {
		const schema = {
			$defs: { amount: { type: "integer", minimum: 5 } },
			type: "object",
			required: ["id"],
			additionalProperties: false,
			properties: { a: { $ref: "#/$defs/amount" }, "b/c d": { enum: ["x", "y"] }, mail: { format: "email" }, list: { minItems: 2 } },
		};
		expect(await check({ a: 3, "b/c d": "z", mail: "x", list: [1], more: 1 }, schema)).toEqual([
			"Not valid. 6 rules are broken:",
			'Document: the key "id" is missing',
			"/more: is not listed in the schema, and extra entries are not allowed",
			"/a: must be at least 5, but is 3",
			'/b~1c d: must be one of "x", "y", but is "z"',
			'/mail: is not a valid email: "x"',
			"/list: needs at least 2 items, but has 1",
		]);
	});
	test("counts the choices of anyOf", async () => {
		expect(await check(1, { anyOf: [{ type: "string" }, { type: "null" }] })).toEqual(["Not valid. 3 rules are broken:", "Document: fits none of the choices in anyOf", "Document: (choice 1) must be string, but is integer", "Document: (choice 2) must be null, but is integer"]);
	});
	test("a correct document and a wrong schema", async () => {
		expect(await check({ a: 1 }, { type: "object" })).toEqual(["Valid. The document meets every rule of the schema."]);
		await expect(check({}, { type: "strin" })).rejects.toThrow("The schema itself is not valid at /type");
	});
});

describe("faults with their place", () => {
	test("JSON with comments", async () => {
		await expect(run("jsonc-to-json", { input: '{\n  "a": 1\n  "b": 2\n}' })).rejects.toThrow("Line 3, column 3: A comma is missing.");
	});
	test("canonical JSON names rounded numbers", async () => {
		const items = (await (jsonFormats as unknown as typeof tools)["json-canonicalize"].run({ input: '{"b":12345678901234567890,"a":1e21}' })) as Item[];
		expect(items.map((item) => item.text)).toEqual(['{"a":1e+21,"b":12345678901234567000}', expect.stringContaining("12345678901234567890 became 12345678901234567000")]);
	});
	test("JSON Patch names the operation", async () => {
		await expect(run("json-patch", { input: '{"a":1}', patch: '[{"op":"test","path":"/a","value":1},{"op":"remove","path":"/b"}]' })).rejects.toThrow("Operation 2 (remove /b): the pointer does not exist. Nothing was changed.");
		await expect(run("json-patch", { input: '{"a":1}', patch: '[{"op":"test","path":"/a","value":2}]' })).rejects.toThrow("the value is 1 and not 2");
	});
	test("unflatten names the path", async () => {
		await expect(run("json-unflatten", { input: '{"a.b":1,"a":2}' })).rejects.toThrow("The path a clashes");
	});
});

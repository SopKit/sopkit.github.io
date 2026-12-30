import { describe, expect, test } from "bun:test";
import { jsonToTable, jsonToText, jsonToXml, jsonToYaml, tableToJson, xmlToJson, yamlToJson } from "@/lib/text/convert-data";

const table = (source: string, options = {}) => jsonToTable(source, ",", { flatten: true, header: true, ...options });
const json = (source: string, options = {}) => tableToJson(source, { shape: "objects", typed: true, nest: false, indent: "", ...options }).output;
const xml = (source: string, options = {}) => jsonToXml(source, { root: "root", item: "item", attributePrefix: "@", indent: "  ", ...options }).output.split("\n").slice(1).join("\n");

describe("JSON to a table", () => {
	test("keys of every record, nested objects, quotes and long numbers", () => {
		expect(table('[{"id":12345678901234567890,"a":{"b":"x, y","c":null}},{"id":2,"z":"say \\"hi\\"","tags":[1,2]}]').output).toBe('id,a.b,a.c,z,tags\r\n12345678901234567890,"x, y",,,\r\n2,,,"say ""hi""","[1,2]"');
		expect(table('[{"a":{"b":1}}]', { flatten: false }).output).toBe('a\r\n"{""b"":1}"');
	});
	test("an outer object, one record, plain values and lists of lists", () => {
		expect(table('{"total":2,"orders":[{"n":1},{"n":2}]}')).toMatchObject({ output: "n\r\n1\r\n2", from: "orders", rows: 2 });
		expect(table('{"a":1,"b":2}').output).toBe("a,b\r\n1,2");
		expect(table("[1,2]").output).toBe("value\r\n1\r\n2");
		expect(table('[["a","b"],[1,2]]').output).toBe("a,b\r\n1,2");
		expect(() => table("[]")).toThrow("list is empty");
	});
});

describe("a table to JSON", () => {
	test("quotes, line breaks inside cells, semicolons", () => {
		expect(json('a,b\n"1,5","x\ny"')).toBe('[{"a":"1,5","b":"x\\ny"}]');
		expect(json("a;b\n1;2")).toBe('[{"a":1,"b":2}]');
	});
	test("codes stay text, empty numbers are null", () => {
		expect(json("zip,n,ok,note\n0150,1.10,true,\n0250,,false,x")).toBe('[{"zip":"0150","n":1.10,"ok":true,"note":""},{"zip":"0250","n":null,"ok":false,"note":"x"}]');
		expect(json("zip\n0150", { typed: false })).toBe('[{"zip":"0150"}]');
	});
	test("shapes and nesting", () => {
		expect(json("id,a.b,a.c\nx,1,2", { shape: "keyed", nest: true })).toBe('{"x":{"id":"x","a":{"b":1,"c":2}}}');
		expect(json("a,a\n1,2", { shape: "arrays" })).toBe('[["a","a_2"],[1,2]]');
		expect(json("a,a.b\n1,2", { nest: true })).toBe('[{"a":1,"a.b":2}]');
	});
});

describe("XML", () => {
	test("JSON to XML gives one root and legal names", () => {
		expect(xml('{"first name":"A & B","n":[1,2],"e":null}')).toBe("<root>\n  <first_name>A &amp; B</first_name>\n  <n>1</n>\n  <n>2</n>\n  <e/>\n</root>");
		expect(xml('{"order":{"@id":"7","#text":"x"}}')).toBe('<order id="7">x</order>');
		expect(xml("[1,[2,3]]")).toBe("<root>\n  <item>1</item>\n  <item>\n    <item>2</item>\n    <item>3</item>\n  </item>\n</root>");
	});
	test("XML to JSON and back", () => {
		const source = '<order id="7"><line n="1">Tea</line><line n="2">Milk</line><note/></order>';
		const back = xmlToJson(source, { attributePrefix: "@", typed: false, alwaysLists: false, dropPrefixes: false }, "");
		expect(back).toBe('{"order":{"@id":"7","line":[{"@n":"1","#text":"Tea"},{"@n":"2","#text":"Milk"}],"note":""}}');
		expect(jsonToXml(back, { root: "root", item: "item", attributePrefix: "@", indent: "" }).output).toBe(`<?xml version="1.0" encoding="UTF-8"?>\n${source}`);
	});
});

describe("JSON to text", () => {
	const source = '{"orderId":7,"customer":{"first_name":"Ada"},"items":[{"sku":"A","n":2},{"sku":"B","n":1}],"tags":["x","y"],"empty":[]}';
	test("outline", () => {
		expect(jsonToText(source, "outline", true)).toBe("order Id: 7\ncustomer:\n  first name: Ada\nitems:\n  - sku: A\n    n: 2\n  - sku: B\n    n: 1\ntags:\n  - x\n  - y\nempty: none");
	});
	test("lines and values", () => {
		expect(jsonToText(source, "lines", false)).toBe("orderId: 7\ncustomer.first_name: Ada\nitems[1].sku: A\nitems[1].n: 2\nitems[2].sku: B\nitems[2].n: 1\ntags[1]: x\ntags[2]: y\nempty: none");
		expect(jsonToText(source, "values", false)).toBe("7\nAda\nA\n2\nB\n1\nx\ny");
		expect(jsonToText('"plain"', "outline", false)).toBe("plain");
	});
});

describe("YAML", () => {
	test("strings that look like something else are quoted", async () => {
		expect(await jsonToYaml('{"a":"yes","b":"012","c":"1.0","d":12345678901234567890,"e":1.10,"f":"x: y","g":null,"h":[]}')).toBe('a: "yes"\nb: "012"\nc: "1.0"\nd: 12345678901234567890\ne: 1.10\nf: "x: y"\ng: null\nh: []\n');
	});
	test("YAML to JSON keeps digits, reads anchors and several documents", async () => {
		expect((await yamlToJson("id: 12345678901234567890\nv: 1.10\nbase: &b\n  x: 1\nall:\n  <<: *b\n  y: no", { indent: "" })).output).toBe('{"id":12345678901234567890,"v":1.10,"base":{"x":1},"all":{"x":1,"y":"no"}}');
		expect((await yamlToJson("a: no\nd: 2026-01-05", { old: true, indent: "" })).output).toBe('{"a":false,"d":"2026-01-05"}');
		expect(await yamlToJson("a: 1\n---\nb: 2 # note", { indent: "" })).toMatchObject({ output: '[{"a":1},{"b":2}]', documents: 2, comments: true });
		expect((await yamlToJson("x: .inf\n1: a", { indent: "" })).output).toBe('{"1":"a","x":null}');
	});
	test("mistakes name the line", async () => {
		expect(yamlToJson("a: 1\nb: [1, 2\nc: 3")).rejects.toThrow(/^Line \d, column \d+: /);
		expect(yamlToJson("a:\n\tb: 1")).rejects.toThrow("Line 2");
	});
});

test("an object by first column names the keys that occur twice", () => {
	const result = tableToJson("id,a\n1,2\n2,2\n1,3", { shape: "keyed", typed: true, nest: false });
	expect(result.repeated).toEqual(["1"]);
	expect(JSON.parse(result.output)["1"].a).toBe(3);
});

describe("formulas in a table", () => {
	const source = '[{"name":"=HYPERLINK(\\"http://x\\")","n":-5,"phone":"+91 98765 43210","at":"@SUM(1)","d":"-2+cmd"}]';
	test("are named, and numbers and phone numbers are not", () => {
		const result = table(source);
		expect(result.formulas).toEqual(["name", "at", "d"]);
		expect(result.output.split("\r\n")[1]).toBe('"=HYPERLINK(""http://x"")",-5,+91 98765 43210,@SUM(1),-2+cmd');
	});
	test("get an apostrophe on request", () => {
		expect(table(source, { disarm: true }).output.split("\r\n")[1]).toBe('"\'=HYPERLINK(""http://x"")",-5,+91 98765 43210,\'@SUM(1),\'-2+cmd');
	});
});

test("YAML quotes words, codes and dates that a parser would change", async () => {
	expect(await jsonToYaml('{"a":"no","b":"012","c":"2026-12-30","d":"1.10","e":1.10,"no":1}')).toBe('a: "no"\nb: "012"\nc: "2026-12-30"\nd: "1.10"\ne: 1.10\n"no": 1\n');
});

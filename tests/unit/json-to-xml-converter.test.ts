import { describe, expect, test } from "bun:test";
import { jsonToText, jsonToXml } from "@/lib/text/convert-data";

const convert = (value: unknown) => jsonToXml(JSON.stringify(value), { root: "root", item: "item", attributePrefix: "@", indent: "" });
const body = (value: unknown) => convert(value).output.split("\n").slice(1).join("\n");

describe("JSON to XML", () => {
	test("namespace declarations keep their name", () => {
		const envelope = { "soap:Envelope": { "@xmlns:soap": "http://schemas.xmlsoap.org/soap/envelope/", "soap:Body": { "@xmlns": "urn:x", ping: 1 } } };
		expect(body(envelope)).toBe('<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body xmlns="urn:x"><ping>1</ping></soap:Body></soap:Envelope>');
		expect(convert(envelope)).toMatchObject({ renamed: [], undeclared: [] });
	});
	test("a prefix without a declaration is reported", () => {
		expect(convert({ "a:b": { "c:d": 1, "@xml:lang": "en" } }).undeclared).toEqual(["a", "c"]);
	});
	test("illegal names, escaping and empty values", () => {
		expect(body({ "1st": 1, "a b": 'x < y & "z"', "@id": '5"<', e: null, l: [] })).toBe('<root id="5&quot;&lt;"><_1st>1</_1st><a_b>x &lt; y &amp; "z"</a_b><e/><l/></root>');
	});
});

describe("JSON to text", () => {
	test("empty lists and empty documents", () => {
		expect(jsonToText('{"a":[],"b":{"c":{}}}', "lines", false)).toBe("a: none\nb.c: none");
		expect(() => jsonToText("[]", "outline", false)).toThrow("no values");
		expect(() => jsonToText('{"a":null}', "values", false)).toThrow("no values");
	});
});

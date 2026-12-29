import { describe, expect, test } from "bun:test";
import { elementName, parseXml, printXml, xmlValue } from "@/lib/text/xml-doc";

const pretty = (source: string, indent = "  ") => printXml(parseXml(source), { indent });
const value = (source: string, options = {}) => xmlValue(parseXml(source).root, { attributePrefix: "@", typed: false, alwaysLists: false, dropPrefixes: false, ...options });

describe("printing", () => {
	test("nested elements, comments, declaration and CDATA", () => {
		const source = '<?xml version="1.0"?><!-- a --><r a=\'1\' b="x > y"><i><n>1</n><e/><s><![CDATA[a><b]]></s></i></r>';
		expect(pretty(source)).toBe('<?xml version="1.0"?>\n<!-- a -->\n<r a=\'1\' b="x > y">\n  <i>\n    <n>1</n>\n    <e/>\n    <s><![CDATA[a><b]]></s>\n  </i>\n</r>');
		expect(printXml(parseXml(pretty(source)), { indent: "", comments: false })).toBe('<?xml version="1.0"?><r a=\'1\' b="x > y"><i><n>1</n><e/><s><![CDATA[a><b]]></s></i></r>');
	});
	test("mixed text is never changed", () => {
		const source = "<p>Read <b>this</b> <i>now</i>, please.\n  Thanks</p>";
		expect(pretty(`<d>${source}</d>`)).toBe(`<d>\n  ${source}\n</d>`);
		expect(printXml(parseXml(`<d> ${source} </d>`), { indent: "" })).toBe(`<d>${source}</d>`);
		expect(pretty('<d><pre xml:space="preserve"> <a/> </pre></d>')).toBe('<d>\n  <pre xml:space="preserve"> <a/> </pre>\n</d>');
	});
	test("printing twice gives the same text", () => {
		const source = "<a><b><c>1</c><c>2</c></b><!-- x --><d/></a>";
		expect(pretty(pretty(source))).toBe(pretty(source));
	});
});

describe("mistakes name their place", () => {
	const cases: [string, string][] = [
		["<a>\n  <b></a>", "Line 2, column 6: </a> does not match <b>, which was opened on line 2."],
		["<a><b></b>", "Line 1, column 1: <a> is never closed."],
		["<a/><b/>", "second root element"],
		["<a>x & y</a>", "Line 1, column 6: A single & has to be written as &amp;."],
		["<a>&nbsp;</a>", "&nbsp; is not defined"],
		["<a b=1/>", "needs quotation marks"],
		['<a b="1" b="2"/>', "stands twice"],
		['<a b="<"/>', "&lt;"],
		["<Item></item>", "capitals"],
		["<1a/>", "tag name is expected"],
		["\n<?xml version='1.0'?><a/>", "very first thing"],
		["hello", "text before the first element"],
		["<a/>x", "text after the end"],
		["", "no element"],
		["<!-- a -- b --><a/>", "Two hyphens"],
		["<a", "has no >"],
	];
	for (const [source, message] of cases) test(source || "(empty)", () => expect(() => parseXml(source)).toThrow(message));
	test("own entities resolve, nested ones do not grow", () => {
		expect(value('<!DOCTYPE a [<!ENTITY co "SopKit"><!ENTITY x "&co;&co;">]><a>&co; &x;</a>')).toEqual({ a: "SopKit &co;&co;" });
	});
	test("names in other scripts are fine", () => expect(value("<größe><नाम>अ</नाम></größe>")).toEqual({ größe: { नाम: "अ" } }));
});

describe("values", () => {
	const source = '<s:order xmlns:s="urn:x" id="007"><item n="1">Tea &amp; milk</item><item n="2"/><total>12.50</total><paid>true</paid><note> <![CDATA[ a<b ]]></note></s:order>';
	test("attributes, repeated children and text", () => {
		expect(value(source)).toEqual({ "s:order": { "@xmlns:s": "urn:x", "@id": "007", item: [{ "@n": "1", "#text": "Tea & milk" }, { "@n": "2" }], total: "12.50", paid: "true", note: "  a<b " } });
	});
	test("typed, lists and dropped prefixes", () => {
		expect(value("<r><a>12</a><a>1.50</a><b>007</b><c>true</c><d/></r>", { typed: true })).toEqual({ r: { a: [12, "1.50"], b: "007", c: true, d: null } });
		expect(value("<r><a>1</a></r>", { alwaysLists: true })).toEqual({ r: { a: ["1"] } });
		expect(value(source, { dropPrefixes: true })).toHaveProperty("order.@id", "007");
	});
});

test("element names", () => {
	expect(["first name", "2nd", "a&b", "", "xmlThing", "soap:Body", "größe"].map(elementName)).toEqual(["first_name", "_2nd", "a_b", "_", "_xmlThing", "soap:Body", "größe"]);
});

test("a large file is quick", () => {
	const big = `<r>${"<row id=\"1\"><a>text</a><b>1</b></row>".repeat(40_000)}</r>`;
	const start = performance.now();
	pretty(big);
	expect(performance.now() - start).toBeLessThan(4000);
});

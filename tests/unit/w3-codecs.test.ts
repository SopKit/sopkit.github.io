import { describe, expect, test } from "bun:test";
import { decodeUrl, encodeUrl, queryParts } from "@/lib/text/url-codec";
import { describeUuid, NAMESPACES, readUuid, uuidsV7, uuidV4, uuidV5 } from "@/lib/text/uuid";
import { escapeForXml, namesToNumbers, removeForbidden } from "@/lib/text/xml-entities";

describe("URL encoding", () => {
	test("values", () => {
		expect(encodeUrl("a b&c=d/é?😀", "value")).toBe("a%20b%26c%3Dd%2F%C3%A9%3F%F0%9F%98%80");
		expect(encodeUrl("it's (ok)*!", "value", true)).toBe("it%27s%20%28ok%29%2A%21");
		expect(encodeUrl("half \ud83d", "value")).toBe("half%20%EF%BF%BD");
	});
	test("a whole address", () => {
		expect(encodeUrl("https://example.com/my file.pdf?q=fish & chips#top", "address")).toBe("https://example.com/my%20file.pdf?q=fish%20&%20chips#top");
		expect(encodeUrl("https://example.com/a%20b/ü", "address")).toBe("https://example.com/a%20b/%C3%BC");
		expect(encodeUrl("http://[::1]:80/100%", "address")).toBe("http://[::1]:80/100%25");
	});
	test("form data", () => expect(encodeUrl("a b+c~", "form")).toBe("a+b%2Bc%7E"));
	test("decoding", () => {
		expect(decodeUrl("a%20b%26c+d", true).text).toBe("a b&c d");
		expect(decodeUrl("a+b", false).text).toBe("a+b");
		const odd = decodeUrl("caf%E9 100% %zz ok%C3%A9", true);
		expect(odd.text).toBe("café 100% %zz oké");
		expect(odd.legacy).toEqual(["%E9"]);
		expect(odd.stray).toBe(2);
		expect(decodeUrl("a%2520b", true)).toMatchObject({ text: "a%20b", again: true });
		expect(decodeUrl("100%25 sure", true).again).toBe(false);
	});
	test("query parts", () => {
		expect(queryParts("https://x.example/?q=fish+%26+chips&page=2&flag#a=b")).toEqual([{ name: "q", value: "fish & chips" }, { name: "page", value: "2" }, { name: "flag", value: "" }]);
		expect(queryParts("hello")).toEqual([]);
	});
});

describe("XML references", () => {
	const read = (reference: string) => ({ "&nbsp;": "\u00a0", "&copy;": "©", "&eacute;": "é", "&LT;": "<" })[reference] ?? reference;
	test("escape", () => {
		expect(escapeForXml(`<a href="x">Tom & Jerry's</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;");
		expect(escapeForXml(`"é" 😀`, { quotes: false, ascii: true })).toBe(`"&#233;" &#128512;`);
	});
	test("HTML names become numbers", () => {
		const result = namesToNumbers('<p title="a&nbsp;b">Fish & chips &copy; &amp; &#233; &foo; &LT;</p><![CDATA[&nbsp; & ]]>', read);
		expect(result.text).toBe('<p title="a&#160;b">Fish &amp; chips &#169; &amp; &#233; &amp;foo; &lt;</p><![CDATA[&nbsp; & ]]>');
		expect(result.unknown).toEqual(["&foo;"]);
		expect(result.ampersands).toBe(2);
	});
	test("a link address with parameters", () => expect(namesToNumbers('<a href="?a=1&b=2&copy=3">', read).text).toBe('<a href="?a=1&amp;b=2&amp;copy=3">'));
	test("forbidden characters", () => expect(removeForbidden("a\u0000b\u000bc\td\ud83d")).toEqual({ text: "abc\td", removed: 3 }));
});

describe("UUID", () => {
	test("version 4", () => {
		const made = Array.from({ length: 500 }, uuidV4);
		expect(new Set(made).size).toBe(500);
		expect(made.every((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id))).toBe(true);
	});
	test("version 7 keeps its order", () => {
		const made = uuidsV7(5000, Date.UTC(2026, 0, 2));
		expect([...made].sort()).toEqual(made);
		expect(new Set(made).size).toBe(5000);
		expect(describeUuid(made[0])?.time?.toISOString()).toBe("2026-01-02T00:00:00.000Z");
	});
	test("version 5, example of RFC 9562", async () => {
		expect(await uuidV5("www.example.com", NAMESPACES.dns)).toBe("2ed6657d-e927-568b-95e1-2665a8aea6a2");
	});
	test("reading", () => {
		expect(readUuid("{2ED6657D-E927-568B-95E1-2665A8AEA6A2}")).toBe("2ed6657de927568b95e12665a8aea6a2");
		expect(readUuid("2ed6657d-e927-568b-95e1-2665a8aea6a")).toBe(null);
		// Examples of RFC 9562, appendix A.
		expect(describeUuid("C232AB00-9414-11EC-B3C8-9F6BDECED846")?.time?.toISOString()).toBe("2022-02-22T19:22:22.000Z");
		expect(describeUuid("1EC9414C-232A-6B00-B3C8-9F6BDECED846")?.time?.toISOString()).toBe("2022-02-22T19:22:22.000Z");
		expect(describeUuid("017F22E2-79B0-7CC3-98C4-DC0C0C07398F")?.time?.toISOString()).toBe("2022-02-22T19:22:22.000Z");
		expect(describeUuid("00000000-0000-0000-0000-000000000000")?.about).toContain("nil");
	});
});

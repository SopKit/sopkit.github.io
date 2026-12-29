import { describe, expect, it } from "bun:test";
import { decodeEntities, decodeNumeric, encodeEntities, HTML4_ENTITIES } from "@/lib/dev/html-entities";

describe("HTML encoding", () => {
	it("escapes the five characters that matter in markup", () => {
		expect(encodeEntities(`<a href="x?a=1&b=2">it's</a>`).output).toBe("&lt;a href=&quot;x?a=1&amp;b=2&quot;&gt;it&#39;s&lt;/a&gt;");
	});
	it("writes named, decimal and hexadecimal references", () => {
		expect(encodeEntities("© é € 😀", { scope: "non-ascii" }).output).toBe("&copy; &eacute; &euro; &#128512;");
		expect(encodeEntities("é😀", { scope: "non-ascii", format: "decimal" }).output).toBe("&#233;&#128512;");
		expect(encodeEntities("é😀", { scope: "non-ascii", format: "hex" }).output).toBe("&#xE9;&#x1F600;");
		expect(encodeEntities("a b\n", { scope: "everything", format: "decimal" }).output).toBe("&#97;&#32;&#98;\n");
	});
	it("avoids double encoding when asked", () => {
		expect(encodeEntities("AT&T &amp; &copy; &#39;", { keepExisting: true }).output).toBe("AT&amp;T &amp; &copy; &#39;");
		expect(encodeEntities("&amp;").output).toBe("&amp;amp;");
	});
	it("knows the 252 names of HTML 4", () => {
		expect(HTML4_ENTITIES).toHaveLength(252);
		expect(HTML4_ENTITIES.find((item) => item.name === "euro")?.code).toBe(0x20ac);
		expect(HTML4_ENTITIES.find((item) => item.name === "hearts")?.char).toBe("♥");
	});
});

describe("HTML decoding", () => {
	it("decodes names and numbers and counts them", () => {
		const { output, references } = decodeEntities("&lt;p&gt;Fish &amp; chips &#163;5 &#xA3;6&lt;/p&gt;");
		expect(output).toBe("<p>Fish & chips £5 £6</p>");
		expect(references.find((item) => item.reference === "&lt;")?.count).toBe(2);
	});
	it("follows the HTML standard for odd numbers", () => {
		expect(decodeNumeric(128).char).toBe("€");
		expect(decodeNumeric(150).char).toBe("–");
		expect(decodeNumeric(0).char).toBe("\ufffd");
		expect(decodeNumeric(0xd800).char).toBe("\ufffd");
		expect(decodeNumeric(0x110000).char).toBe("\ufffd");
		expect(decodeNumeric(0x1f600).char).toBe("😀");
	});
	it("spots text that was encoded twice", () => {
		const once = decodeEntities("&amp;lt;b&amp;gt;");
		expect(once.output).toBe("&lt;b&gt;");
		expect(once.remaining).toBe(2);
		expect(decodeEntities(once.output).output).toBe("<b>");
	});
	it("leaves unknown names and plain ampersands alone", () => {
		const result = decodeEntities("AT&T &bogus; a && b");
		expect(result.output).toBe("AT&T &bogus; a && b");
		expect(result.unknown).toEqual(["&bogus;"]);
	});
	it("can require the semicolon", () => {
		const parseHtml = (reference: string) => (reference === "&copy" ? "©" : reference);
		expect(decodeEntities("?a=1&copy=2", { parseHtml }).output).toBe("?a=1©=2");
		expect(decodeEntities("?a=1&copy=2", { parseHtml, requireSemicolon: true }).output).toBe("?a=1&copy=2");
	});
});

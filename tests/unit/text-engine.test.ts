import { describe, expect, test } from "bun:test";
import { textTools } from "@/lib/engines/text.js";
import { stripHtml } from "@/lib/text/strip-html";
import { splitThread } from "@/lib/text/thread";

type Output = { name?: string; text: string }[] | string;
type Tool = { fields: { name: string; default: unknown }[]; run: (v: Record<string, unknown>) => Promise<Output> };
const run = async (id: string, values: Record<string, unknown> = {}) => {
	const tool = (textTools as unknown as Record<string, Tool>)[id];
	const out = await tool.run({ ...Object.fromEntries(tool.fields.map((field) => [field.name, field.default])), ...values });
	return typeof out === "string" ? [{ text: out }] : out;
};
const first = async (id: string, values?: Record<string, unknown>) => (await run(id, values))[0].text;

describe("text engine", () => {
	test("counts Hindi words whole and does not end sentences at abbreviations", async () => {
		expect(await first("text-analyzer", { input: "नमस्ते दुनिया। यह हिन्दी है।" })).toContain("Words: 5");
		expect(await first("sentence-counter")).toContain("Sentences: 3\n");
	});
	test("line counter", async () => {
		const out = await first("line-counter", { input: "a\n\nlonger\n" });
		expect(out).toContain("Lines: 3");
		expect(out).toContain("Empty lines: 1");
		expect(out).toContain("line 3, 6 characters");
	});
	test("reverse keeps the last line break out of the list", async () => {
		expect(await first("reverse-lines", { input: "a\r\nb\r\nc\r\n" })).toBe("c\nb\na");
	});
	test("line numbers go on and come off", async () => {
		const numbered = await first("line-numbers", { input: "x\n\n  y", start: "9" });
		expect(numbered).toBe(" 9  x\n10  \n11    y");
		expect(await first("line-numbers", { input: numbered, mode: "Remove numbers" })).toBe("x\n\n  y");
		expect(await first("line-numbers", { input: "1. one\n2) two\n3: three", mode: "Remove numbers" })).toBe("one\ntwo\nthree");
	});
	test("text cleaner", async () => {
		expect(await first("text-cleaner", { dedupe: true })).toBe('"Order list"\nMilk\nmilk\nEggs...');
		expect(await first("text-cleaner", { input: "b10\nb9\na", order: "Sort A to Z" })).toBe("a\nb9\nb10");
	});
	test("smart quotes and trims", async () => {
		expect(await first("smart-quotes", { input: "“It’s”" })).toBe("\"It's\"");
		expect(await first("trim-whitespace", { input: "  a \t\n b ", side: "The end of each line" })).toBe("  a\n b");
	});
	test("hashtags keep Hindi vowel signs", async () => {
		expect(await first("hashtag-formatter")).toBe("#OpenSource #WebDev #Browser #हिन्दीसाहित्य");
	});
});

describe("html to plain text", () => {
	test("blocks do not run together and entities are decoded", () => {
		expect(stripHtml("<p>One</p><p>Two &amp; three</p>").text).toBe("One\n\nTwo & three");
		expect(stripHtml("a<br>b<ul><li>c</li><li>d</li></ul>").text).toBe("a\nb\n\n- c\n- d");
		expect(stripHtml("<b>bo</b>ld").text).toBe("bold");
	});
	test("scripts, comments and quoted > signs", () => {
		expect(stripHtml('x<script>if (a<b) alert("</p>")</script><!-- no --><a title="a > b">y</a>').text).toBe("x y");
	});
	test("links and code", () => {
		expect(stripHtml('<a href="https://example.com/?a=1&amp;b=2">Docs</a>', { keepLinks: true }).text).toBe("Docs (https://example.com/?a=1&b=2)");
		expect(stripHtml("<pre>a\n  b</pre>").text).toBe("a\n  b");
		expect(stripHtml("5 < 6 and 7 > 3").text).toBe("5 < 6 and 7 > 3");
	});
});

describe("thread splitter", () => {
	const text = `${"Short sentence here. ".repeat(20)}\n\nLast paragraph.`;
	test("every post fits, numbers match, nothing is lost", () => {
		const posts = splitThread(text, { limit: 100, rule: "x", numbering: "1/5" });
		expect(posts.every((post) => post.length <= 100)).toBe(true);
		expect(posts.at(-1)?.text.endsWith(` ${posts.length}/${posts.length}`)).toBe(true);
		expect(posts.map((post) => post.text.replace(/ \d+\/\d+$/, "")).join(" ").replace(/\s+/g, " ")).toBe(text.replace(/\s+/g, " ").trim());
	});
	test("short text stays one post without a number, long words are cut whole characters", () => {
		expect(splitThread("Hi.", { limit: 280, rule: "x", numbering: "1/5" })).toEqual([{ text: "Hi.", length: 3 }]);
		const parts = splitThread("👩‍👧".repeat(50), { limit: 20, rule: "visible", numbering: "none" });
		expect(parts.map((part) => part.length)).toEqual([20, 20, 10]);
		expect(splitThread("One two three. 🎉🎉", { limit: 280, rule: "x", numbering: "1/5" })[0].text).toContain("🎉");
	});
});

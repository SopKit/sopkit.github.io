import { describe, expect, test } from "bun:test";
import { marked } from "marked";
import { buildToc, createAnchors, formatLinks, githubAnchor, listLinks } from "@/lib/text/markdown-structure";

const toc = (markdown: string, from = 1, to = 6) => buildToc(marked, markdown, { from, to }).split("\n");

describe("markdown table of contents", () => {
	// The example headings on docs.github.com, "Section links".
	test("anchors follow GitHub's documented examples", () => {
		expect(toc("# Example headings\n\n## Sample Section\n\n## This'll be a _Helpful_ Section About the Greek Letter Θ!\nA heading containing characters not allowed in fragments, UTF-8 characters, two consecutive spaces between the first and second words, and formatting.\n\n## This heading is not unique in the file\n\nTEXT 1\n\n## This heading is not unique in the file\n\nTEXT 2")).toEqual([
			"- [Example headings](#example-headings)",
			"  - [Sample Section](#sample-section)",
			"  - [This'll be a _Helpful_ Section About the Greek Letter Θ!](#thisll-be-a-helpful-section-about-the-greek-letter-θ)",
			"  - [This heading is not unique in the file](#this-heading-is-not-unique-in-the-file)",
			"  - [This heading is not unique in the file](#this-heading-is-not-unique-in-the-file-1)",
		]);
	});
	test("front matter, code blocks and comments hold no headings", () => {
		expect(toc("---\ntitle: x\n# note\n---\n# A\n```sh\n# no\n```\n<!--\n# no\n-->\n    # no")).toEqual(["- [A](#a)"]);
	});
	test("C# keeps its sign, underlined headings count, links are unwrapped", () => {
		expect(toc("# C#\n\nSetup\n-----\n\n## [Docs](https://a.example)")).toEqual(["- [C#](#c)", "  - [Setup](#setup)", "  - [Docs](#docs)"]);
	});
	test("a skipped level indents one step only", () => {
		expect(toc("## A\n##### B\n## C")).toEqual(["- [A](#a)", "  - [B](#b)", "- [C](#c)"]);
	});
	test("headings left out of the list still use up their anchor", () => {
		expect(toc("# Setup\n## Setup", 2)).toEqual(["- [Setup](#setup-1)"]);
	});
	// Recorded from github.com by the github-slugger project (test/fixtures.json).
	test("a heading that already ends in a number does not clash", () => {
		const next = createAnchors();
		expect(["echo", "echo", "echo 1", "echo-1", "echo"].map(next)).toEqual(["echo", "echo-1", "echo-1-1", "echo-1-2", "echo-2"]);
	});
	test("Hindi vowel signs stay", () => {
		expect(githubAnchor("हिन्दी भाषा")).toBe("हिन्दी-भाषा");
	});
});

describe("markdown link extractor", () => {
	const markdown = '[a](https://a.example "T") ![i](i.png) [ref][r] <https://auto.example> <a class="z" href="https://html.example?a=1&amp;b=2">h</a>\n\n| x |\n|---|\n| [t](t.md) |\n\n`[no](no)`\n\n[r]: https://ref.example\n[old]: https://old.example';
	test("finds every kind", () => {
		expect(listLinks(marked, markdown).map((link) => [link.kind, link.url])).toEqual([
			["link", "https://a.example"],
			["image", "i.png"],
			["link", "https://ref.example"],
			["link", "https://auto.example"],
			["html link", "https://html.example?a=1&b=2"],
			["link", "t.md"],
			["unused reference", "https://old.example"],
		]);
	});
	test("CSV quotes cells that need it", () => {
		expect(formatLinks([{ kind: "link", text: 'say "hi", all', url: "u", title: "" }], "Links and images", "CSV with type, text, URL and title")).toBe('type,text,url,title\nlink,"say ""hi"", all",u,');
	});
});

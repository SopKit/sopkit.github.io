import { describe, expect, test } from "bun:test";
import { documentTitle, fileStem, htmlPage, markdownToHtml, markdownToPlain } from "@/lib/text/markdown";

describe("markdownToHtml", () => {
	test("links, tables, ordered lists and nested lists", () => {
		const html = markdownToHtml("1. One\n2. Two\n   - in [MDN](https://developer.mozilla.org/)\n\n| a | b |\n|---|--:|\n| 1 | 2 |");
		expect(html).toContain("<ol>");
		expect(html).toContain('<a href="https://developer.mozilla.org/">MDN</a>');
		expect(html).toContain('<td align="right">2</td>');
		expect(html).not.toContain("className");
	});
	test("code keeps its characters and its language", () => {
		expect(markdownToHtml("```js\nif (a < b && c) {}\n```")).toBe('<pre><code class="language-js">if (a &lt; b &amp;&amp; c) {}\n</code></pre>');
	});
	test("line breaks are an option", () => {
		expect(markdownToHtml("a\nb")).toBe("<p>a\nb</p>");
		expect(markdownToHtml("a\nb", { breaks: true })).toBe("<p>a<br>b</p>");
	});
	test("heading ids follow GitHub and repeat with a number", () => {
		expect(markdownToHtml("# What's *new*?\n# What's new?\n## हिन्दी पाठ", { headingIds: true })).toBe(
			'<h1 id="whats-new">What&#39;s <em>new</em>?</h1>\n<h1 id="whats-new-1">What&#39;s new?</h1>\n<h2 id="हिन्दी-पाठ">हिन्दी पाठ</h2>',
		);
	});
	test("snake_case and multiplication stay as typed", () => {
		expect(markdownToHtml("my_file_name and 2 * 3 * 4")).toBe("<p>my_file_name and 2 * 3 * 4</p>");
	});
});

describe("markdownToPlain", () => {
	test("keeps underscores, code, order numbers and entities", () => {
		const text = markdownToPlain("## Plan\n\nSee `my_file` and **my_other_file**, 2 * 3 * 4.\n\n3. three\n4. four &amp; five\n\n```\n# not a heading\n```");
		expect(text).toBe("Plan\n\nSee my_file and my_other_file, 2 * 3 * 4.\n\n3. three\n4. four & five\n\n# not a heading");
	});
	test("links with or without address, images leave the alt text", () => {
		const source = "[Guide](https://example.com/a) ![Logo](x.png) <https://example.com>";
		expect(markdownToPlain(source)).toBe("Guide Logo https://example.com");
		expect(markdownToPlain(source, { links: "address" })).toBe("Guide (https://example.com/a) Logo https://example.com");
	});
	test("lists nest, tasks keep the box, bullets can go", () => {
		expect(markdownToPlain("- a\n  - b\n- [x] done\n- [ ] open")).toBe("- a\n  - b\n- [x] done\n- [ ] open");
		expect(markdownToPlain("* a\n* b", { bullet: "" })).toBe("a\nb");
	});
	test("tables become tab-separated rows and quotes lose the mark", () => {
		expect(markdownToPlain("> said **so**\n\n| a | b |\n|---|---|\n| 1 | 2 |")).toBe("said so\n\na\tb\n1\t2");
	});
	test("escaped characters lose the backslash, html tags go", () => {
		expect(markdownToPlain("1 \\* 2 <b>bold</b><br>next\n\n<div>block</div>")).toBe("1 * 2 bold\nnext\n\nblock");
	});
});

test("page title, file name and preview policy", () => {
	expect(documentTitle("text\n\n# A **big** day")).toBe("A big day");
	expect(documentTitle("just a line")).toBe("just a line");
	expect(fileStem("A big day!")).toBe("a-big-day");
	expect(htmlPage("<p>x</p>", { title: 'a "b" <c>', policy: "preview" })).toContain("img-src data: blob:\"");
	expect(htmlPage("", { title: "a <c>" })).toContain("<title>a &lt;c&gt;</title>");
});

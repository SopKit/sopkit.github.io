import { describe, expect, test } from "bun:test";
import { convertSlugs, slugToText } from "@/lib/text/slug-to-text";

describe("slug to text", () => {
	test("four cases", () => {
		expect(slugToText("best-free_tools", "title")).toBe("Best Free Tools");
		expect(slugToText("best-free_tools", "sentence")).toBe("Best free tools");
		expect(slugToText("best-free_tools", "lower")).toBe("best free tools");
		expect(slugToText("best-free_tools", "upper")).toBe("BEST FREE TOOLS");
	});
	test("small words stay small except at the ends", () => {
		expect(slugToText("a-guide-to-the-art-of-tea", "title", true)).toBe("A Guide to the Art of Tea");
		expect(slugToText("what-to-look-for", "title", true)).toBe("What to Look For");
	});
	test("a full address gives its last part", () => {
		expect(slugToText("https://example.com/blog/my-first-post/?utm=1#top", "title")).toBe("My First Post");
		expect(slugToText("/docs/setup-guide.html", "title")).toBe("Setup Guide");
		expect(slugToText("https://www.example.com/", "lower")).toBe("example.com");
	});
	test("percent-encoded Hindi is decoded, a broken code is left as typed", () => {
		expect(slugToText(encodeURIComponent("हिन्दी-गीत"), "title")).toBe("हिन्दी गीत");
		expect(slugToText("100%-cotton", "title")).toBe("100% Cotton");
	});
	test("one result per line", () => {
		expect(convertSlugs("one-two\r\n\r\nthree-four\r\n", "title")).toBe("One Two\n\nThree Four");
	});
});

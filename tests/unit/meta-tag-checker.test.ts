import { describe, expect, test } from "bun:test";
import { checkPage, normaliseAddress, type PageFacts, reportText } from "@/lib/seo-tools/page-check";

const facts: PageFacts = {
	source: "live",
	url: "https://example.com/a",
	finalUrl: "https://example.com/a",
	status: 200,
	title: "How to clean a pan",
	description: "Five steps with photos.",
	canonical: "https://example.com/a",
	robots: "",
	ogTitle: "x",
	ogDescription: "x",
	ogImage: "https://example.com/a.jpg",
	twitterCard: "summary",
	h1Count: 1,
	h2Count: 3,
	imageCount: 2,
	imgsWithAlt: 2,
	wordCount: 400,
};
const level = (change: Partial<PageFacts>, name: string) => checkPage({ ...facts, ...change }).find((finding) => finding.name === name)?.level;

describe("meta-tag-checker", () => {
	test("a complete page has nothing to fix", () => {
		expect(checkPage(facts).filter((finding) => finding.level !== "ok")).toEqual([]);
	});
	test("noindex and none are flagged, index is not", () => {
		expect(level({ robots: "noindex, follow" }, "Robots")).toBe("fix");
		expect(level({ robots: "none" }, "Robots")).toBe("fix");
		expect(level({ robots: "index, follow, max-image-preview:large" }, "Robots")).toBe("ok");
	});
	test("canonical: same, other, relative, missing", () => {
		expect(level({ canonical: "https://EXAMPLE.com/a" }, "Canonical")).toBe("ok");
		expect(level({ canonical: "https://example.com/b" }, "Canonical")).toBe("look");
		expect(level({ canonical: "/a" }, "Canonical")).toBe("look");
		expect(level({ canonical: "" }, "Canonical")).toBe("look");
	});
	test("several H1 headings are allowed, none is worth a look", () => {
		expect(level({ h1Count: 2 }, "H1 headings")).toBe("ok");
		expect(level({ h1Count: 0 }, "H1 headings")).toBe("look");
	});
	test('alt="" is not a fault when the HTML shows it was written on purpose', () => {
		expect(level({ imageCount: 3, imgsWithAlt: 2, imgsDecorative: 1 }, "Image alt text")).toBe("ok");
		expect(level({ imageCount: 3, imgsWithAlt: 2, imgsDecorative: 0 }, "Image alt text")).toBe("look");
	});
	test("a relative og:image is a fault", () => {
		expect(level({ ogImage: "/a.jpg" }, "og:image")).toBe("fix");
	});
	test("addresses", () => {
		expect(normaliseAddress("example.com/a")).toBe("https://example.com/a");
		expect(normaliseAddress("ftp://example.com")).toBeNull();
		expect(normaliseAddress("javascript:alert(1)")).toBeNull();
		expect(normaliseAddress("two words")).toBeNull();
	});
	test("a pipe in a title does not break the Markdown table", () => {
		const report = reportText(checkPage({ ...facts, title: "Pans | Shop" }), "https://example.com/a", true);
		expect(report).toContain("Pans \\| Shop");
	});
});

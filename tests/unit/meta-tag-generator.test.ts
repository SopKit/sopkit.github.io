import { describe, expect, test } from "bun:test";
import { addressProblem, buildMetaTags, type MetaTagInput, ROBOTS_CHOICES } from "@/lib/seo-tools/head-tags";

const base: MetaTagInput = { title: "", description: "", canonical: "", robots: ROBOTS_CHOICES[0], keywords: "", image: "", siteName: "", ogTitle: "", ogDescription: "", documentBasics: false, social: false };

describe("meta-tag-generator", () => {
	test("quotes, ampersands and angle brackets cannot break the tag", () => {
		const html = buildMetaTags({ ...base, title: 'Tom & "Jerry" <b>', description: 'The 5" pan & lid' });
		expect(html).toBe('<title>Tom &amp; "Jerry" &lt;b&gt;</title>\n<meta name="description" content="The 5&quot; pan &amp; lid">');
	});
	test("index, follow is the default, so it writes no robots tag", () => {
		expect(buildMetaTags({ ...base, title: "A" })).toBe("<title>A</title>");
		expect(buildMetaTags({ ...base, robots: "noindex, follow" })).toBe('<meta name="robots" content="noindex, follow">');
	});
	test("empty fields write nothing", () => {
		expect(buildMetaTags(base)).toBe("");
	});
	test("social tags fall back to the title and description", () => {
		const html = buildMetaTags({ ...base, social: true, title: "Page", description: "About it", image: "https://example.com/a.jpg", canonical: "https://example.com/" });
		expect(html).toContain('<meta property="og:title" content="Page">');
		expect(html).toContain('<meta property="og:description" content="About it">');
		expect(html).toContain('<meta property="og:url" content="https://example.com/">');
		expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
		expect(buildMetaTags({ ...base, social: true, title: "Page", ogTitle: "Shared" })).toContain('<meta property="og:title" content="Shared">');
	});
	test("addresses must be complete", () => {
		expect(addressProblem("Page", "https://example.com/a")).toBeNull();
		expect(addressProblem("Page", "/a")).not.toBeNull();
		expect(addressProblem("Page", "www.example.com")).not.toBeNull();
		expect(addressProblem("Page", "https://example.com/a b")).not.toBeNull();
	});
});

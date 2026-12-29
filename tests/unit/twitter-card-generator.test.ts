import { describe, expect, test } from "bun:test";
import { buildTwitterCard, twitterAdvice, type TwitterInput, xHandle } from "@/lib/seo-tools/head-tags";

const base: TwitterInput = { card: "summary", title: "Small Island Developing States Photo Submission", description: "View the album on Flickr.", image: "https://farm6.staticflickr.com/5510/14338202952_93595258ff_z.jpg", imageAlt: "", site: "@flickr", creator: "" };

describe("twitter-card-generator", () => {
	test("matches the summary card example in X's documentation", () => {
		expect(buildTwitterCard(base).split("\n")).toEqual([
			'<meta name="twitter:card" content="summary">',
			'<meta name="twitter:title" content="Small Island Developing States Photo Submission">',
			'<meta name="twitter:description" content="View the album on Flickr.">',
			'<meta name="twitter:image" content="https://farm6.staticflickr.com/5510/14338202952_93595258ff_z.jpg">',
			'<meta name="twitter:site" content="@flickr">',
		]);
	});
	test("usernames accept a profile link and refuse what X would refuse", () => {
		expect(xHandle("flickr")).toBe("@flickr");
		expect(xHandle("https://x.com/flickr?s=20")).toBe("@flickr");
		expect(xHandle("https://twitter.com/flickr/")).toBe("@flickr");
		expect(xHandle("sixteen_letters_")).toBeNull();
		expect(xHandle("has-hyphen")).toBeNull();
	});
	test("an unusable username is left out, not written", () => {
		const input = { ...base, site: "not valid" };
		expect(buildTwitterCard(input)).not.toContain("twitter:site");
		expect(twitterAdvice(input).fix).toHaveLength(1);
	});
	test("SVG and long alt text are refused", () => {
		expect(twitterAdvice({ ...base, image: "https://example.com/a.svg", imageAlt: "x" }).fix.join()).toContain("SVG");
		expect(twitterAdvice({ ...base, imageAlt: "x".repeat(420) }).fix).toEqual([]);
		expect(twitterAdvice({ ...base, imageAlt: "x".repeat(421) }).fix).toHaveLength(1);
	});
});

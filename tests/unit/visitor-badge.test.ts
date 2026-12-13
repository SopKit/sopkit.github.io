import { describe, it, expect } from "bun:test";
import {
	buildVisitorBadgeUrls,
	normalizeVisitorTargetUrl,
} from "../../src/components/shared/VisitorBadge";

describe("VisitorBadge URL helpers", () => {
	it("normalizes global and root paths to trailing-slash root URL", () => {
		expect(normalizeVisitorTargetUrl(undefined, "https://sopkit.space")).toBe(
			"https://sopkit.space/",
		);
		expect(normalizeVisitorTargetUrl("global", "https://sopkit.space")).toBe(
			"https://sopkit.space/",
		);
		expect(normalizeVisitorTargetUrl("/", "https://sopkit.space")).toBe(
			"https://sopkit.space/",
		);
	});

	it("normalizes page routes with trailing slash and strips query/hash", () => {
		expect(
			normalizeVisitorTargetUrl("/text-to-speech", "https://sopkit.space"),
		).toBe("https://sopkit.space/text-to-speech/");
		expect(
			normalizeVisitorTargetUrl("/pdf-tools/?ref=nav#top", "https://sopkit.space"),
		).toBe("https://sopkit.space/pdf-tools/");
	});

	it("builds visitorbadge.io status and image URLs without double-encoding colors", () => {
		const urls = buildVisitorBadgeUrls({
			path: "/speech-to-text",
			label: "Page",
			labelColor: "#1c1917",
			countColor: "%232563eb",
			baseUrl: "https://sopkit.space",
		});

		expect(urls.targetUrl).toBe("https://sopkit.space/speech-to-text/");
		expect(urls.statusUrl).toBe(
			"https://visitorbadge.io/status?path=https%3A%2F%2Fsopkit.space%2Fspeech-to-text%2F",
		);
		expect(urls.badgeImageUrl).toContain("https://api.visitorbadge.io/api/combined?");
		expect(urls.badgeImageUrl).toContain("label=Page");
		expect(urls.badgeImageUrl).toContain("labelColor=%231c1917");
		expect(urls.badgeImageUrl).toContain("countColor=%232563eb");
		expect(urls.badgeImageUrl).not.toContain("%2523");
	});
});

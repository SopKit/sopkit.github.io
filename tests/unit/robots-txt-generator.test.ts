import { describe, expect, test } from "bun:test";
import { AI_CHOICES, AI_SEARCH, AI_TRAINING, buildRobots, checkRobots } from "@/lib/seo-tools/robots";

const base = { agents: "*", disallow: "/internal/\n/drafts/", allow: "/internal/docs/", sitemaps: "https://example.com/sitemap.xml", ai: AI_CHOICES[0] };

describe("robots.txt generator", () => {
	test("one group, then the sitemap", () => {
		expect(buildRobots(base).file).toBe("User-agent: *\nAllow: /internal/docs/\nDisallow: /internal/\nDisallow: /drafts/\n\nSitemap: https://example.com/sitemap.xml\n");
	});
	test("no paths means nothing is blocked", () => {
		expect(buildRobots({ ...base, disallow: "", allow: "", sitemaps: "" }).file).toBe("User-agent: *\nDisallow:\n");
	});
	test("the AI choice blocks those crawlers and leaves search alone", () => {
		const { file } = buildRobots({ ...base, ai: AI_CHOICES[1] });
		for (const bot of AI_TRAINING) expect(checkRobots(file, bot, "/article").allowed).toBe(false);
		for (const bot of [...AI_SEARCH, "Googlebot", "Bingbot"]) expect(checkRobots(file, bot, "/article").allowed).toBe(true);
		const all = buildRobots({ ...base, ai: AI_CHOICES[2] }).file;
		for (const bot of AI_SEARCH) expect(checkRobots(all, bot, "/article").allowed).toBe(false);
	});
	test("notes: whole site, useless Allow, public file", () => {
		expect(buildRobots({ ...base, disallow: "/" }).notes.join()).toContain("whole site");
		expect(buildRobots({ ...base, allow: "/shop/" }).notes.join()).toContain("changes nothing");
		expect(buildRobots(base).notes.join()).toContain("Anyone can read robots.txt");
	});
	test("clear errors", () => {
		expect(() => buildRobots({ ...base, disallow: "https://example.com/private/" })).toThrow("/private/");
		expect(() => buildRobots({ ...base, disallow: "*.pdf" })).toThrow("/*.pdf$");
		expect(() => buildRobots({ ...base, agents: "Mozilla/5.0" })).toThrow("not a crawler name");
		expect(() => buildRobots({ ...base, sitemaps: "/sitemap.xml" })).toThrow("https://");
	});
});

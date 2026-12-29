import { describe, expect, test } from "bun:test";
import { buildSitemaps, isLastmod } from "../../src/lib/seo-tools/sitemap";

const plain = { lastmod: "", changefreq: "Leave out", priority: "" };

describe("sitemap generator", () => {
	test("escapes and percent-encodes as in the example on sitemaps.org", () => {
		const { files } = buildSitemaps("http://www.example.com/ümlat.html&q=name", plain);
		expect(files[0].xml).toContain("<loc>http://www.example.com/%C3%BCmlat.html&amp;q=name</loc>");
		expect(files[0].xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')).toBe(true);
	});
	test("a date after the address wins over the common one", () => {
		const { files } = buildSitemaps("https://a.example/ 2026-03-15\nhttps://a.example/b, 2026-02-01T09:30:00+05:30\nhttps://a.example/c", { ...plain, lastmod: "2026-01-01" });
		expect(files[0].xml.match(/<lastmod>[^<]+/g)).toEqual(["<lastmod>2026-03-15", "<lastmod>2026-02-01T09:30:00+05:30", "<lastmod>2026-01-01"]);
	});
	test("tags keep the order of the schema", () => {
		const { files } = buildSitemaps("https://a.example/", { lastmod: "2026-01-01", changefreq: "weekly", priority: "0.80" });
		expect(files[0].xml).toContain("<url><loc>https://a.example/</loc><lastmod>2026-01-01</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>");
	});
	test("names the line that is wrong", () => {
		expect(() => buildSitemaps("https://a.example/\n/about", plain)).toThrow("Line 2");
		expect(() => buildSitemaps("https://a.example/\nhttps://www.a.example/", plain)).toThrow("Line 2 belongs to https://www.a.example");
		expect(() => buildSitemaps("https://a.example/ 2026-02-30", plain)).toThrow("2026-02-30");
		expect(() => buildSitemaps(" \n", plain)).toThrow("at least one");
		expect(() => buildSitemaps(`https://a.example/${"x".repeat(2048)}`, plain)).toThrow("2,048");
	});
	test("repeats and # parts are removed and reported", () => {
		const { files, notes } = buildSitemaps("https://a.example/\nhttps://a.example\nhttps://a.example/#top\nhttps://a.example/b", plain);
		expect(files[0].count).toBe(2);
		expect(notes.join(" ")).toContain("2 repeated addresses");
		expect(notes.join(" ")).toContain("1 address,");
	});
	test("over 50,000 addresses become several files and an index", () => {
		const { files } = buildSitemaps(Array.from({ length: 50_001 }, (_, index) => `https://a.example/${index}`).join("\n"), plain);
		expect(files.map(({ name, count }) => [name, count])).toEqual([["sitemap-index.xml", 2], ["sitemap-1.xml", 50_000], ["sitemap-2.xml", 1]]);
		expect(files[0].xml).toContain("<sitemap><loc>https://a.example/sitemap-2.xml</loc></sitemap>");
	});
	test("no file passes 50 MB", () => {
		const long = "y".repeat(1900);
		const { files } = buildSitemaps(Array.from({ length: 30_000 }, (_, index) => `https://a.example/${long}${index}`).join("\n"), plain);
		expect(files).toHaveLength(3);
		for (const file of files) expect(new TextEncoder().encode(file.xml).length).toBeLessThanOrEqual(52_428_800);
		expect(files[1].count + files[2].count).toBe(30_000);
	});
	test("W3C dates", () => {
		for (const good of ["2026-03-15", "2026-03-15T09:30Z", "2004-12-23T18:00:15+00:00", "2026-03-15T09:30:10.25+05:30"]) expect(isLastmod(good)).toBe(true);
		for (const bad of ["15-03-2026", "2026-3-5", "2026-03-15T09:30", "2026-02-30", "2026-03-15 09:30:00Z", "2026-03-15T25:00Z"]) expect(isLastmod(bad)).toBe(false);
	});
});

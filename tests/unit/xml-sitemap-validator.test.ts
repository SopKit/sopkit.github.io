import { describe, expect, test } from "bun:test";
import { DOMParser } from "@xmldom/xmldom";
import { checkSitemap } from "../../src/lib/seo-tools/sitemap";

const NS = "http://www.sitemaps.org/schemas/sitemap/0.9";
const check = (xml: string, today = "2026-12-30") => checkSitemap(new DOMParser().parseFromString(xml, "application/xml") as unknown as Document, xml, today);
const set = (body: string, ns = NS) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="${ns}">${body}</urlset>`;

describe("sitemap validator", () => {
	test("the sample from sitemaps.org is valid", () => {
		const report = check(set("<url><loc>http://www.example.com/</loc><lastmod>2005-01-01</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>"));
		expect(report).toStartWith("VALID URL sitemap.");
		expect(report).not.toContain("Worth checking");
	});
	test("the sample index is valid", () => {
		const report = check(`<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="${NS}"><sitemap><loc>http://www.example.com/sitemap1.xml.gz</loc><lastmod>2004-10-01T18:23:17+00:00</lastmod></sitemap><sitemap><loc>http://www.example.com/sitemap2.xml.gz</loc><lastmod>2005-01-01</lastmod></sitemap></sitemapindex>`);
		expect(report).toStartWith("VALID sitemap index.");
		expect(report).toContain("2 entries");
	});
	test("lists every problem, not only the first", () => {
		const report = check(set("<url><loc>/a</loc><lastmod>15-03-2026</lastmod></url><url><loc>https://a.example/</loc><priority>7</priority><changefreq>often</changefreq></url><url></url><url><loc>https://b.example/</loc></url>"));
		expect(report).toStartWith("NOT VALID: this URL sitemap has 6 problems");
		for (const part of ['Entry 1: "/a"', 'lastmod "15-03-2026"', 'priority "7"', 'changefreq "often"', "Entry 3 has no <loc>", "Entry 4: https://b.example differs"]) expect(report).toContain(part);
	});
	test("tag order, repeats and future dates are only worth checking", () => {
		const report = check(set("<url><priority>0.5</priority><loc>https://a.example/</loc></url><url><loc>https://a.example</loc><lastmod>2027-01-01</lastmod></url>"));
		expect(report).toStartWith("VALID");
		for (const part of ["another order", "Entry 2 repeats the address of entry 1", "in the future"]) expect(report).toContain(part);
	});
	test("a namespace with https is wrong", () => {
		expect(check(set("<url><loc>https://a.example/</loc></url>", NS.replace("http:", "https:")))).toContain("written exactly like that, with http");
	});
	test("image and hreflang extensions are allowed", () => {
		const report = check(`<urlset xmlns="${NS}" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"><url><loc>https://a.example/</loc><image:image><image:loc>https://a.example/i.jpg</image:loc></image:image></url></urlset>`);
		expect(report).toStartWith("VALID");
		expect(report).toContain("1 extension tag ");
	});
	test("more than 50,000 entries fail", () => {
		expect(check(set(Array.from({ length: 50_001 }, (_, index) => `<url><loc>https://a.example/${index}</loc></url>`).join("")))).toContain("The limit is 50,000");
	});
	test("feeds and pages are named for what they are", () => {
		expect(() => check('<rss version="2.0"></rss>')).toThrow("news feed");
		expect(() => check("<html></html>")).toThrow("starts with <html>");
	});
});

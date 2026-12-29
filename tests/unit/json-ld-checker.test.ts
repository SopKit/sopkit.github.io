import { describe, expect, test } from "bun:test";
import { auditStructuredData, isIsoDate, structuredDataReport } from "../../src/lib/seo-tools/structured-data-rules";

const ctx = { "@context": "https://schema.org" };
const audit = (data: object) => auditStructuredData([{ ...ctx, ...data }]).findings[0];

describe("Google's required properties", () => {
	test("a product needs offers, review or aggregateRating beside its name", () => {
		expect(audit({ "@type": "Product", name: "Mug" }).fix).toEqual(["add one of offers, review, aggregateRating."]);
		expect(audit({ "@type": "Product", name: "Mug", offers: { "@type": "Offer", price: 499, priceCurrency: "INR", availability: "https://schema.org/InStock" } }).fix).toEqual([]);
	});
	test("an article has no required property, only recommended ones", () => {
		const { fix, check } = audit({ "@type": "BlogPosting", headline: "Rye bread" });
		expect(fix).toEqual([]);
		expect(check.join(" ")).toContain("image, datePublished, dateModified, author");
	});
	test("local business, event, recipe, video, software and job", () => {
		expect(audit({ "@type": "Bakery", name: "Loaf" }).fix).toEqual(["add address."]);
		expect(audit({ "@type": "Event", name: "Gig", startDate: "2026-07-21T19:00-05:00", location: { "@type": "Place", name: "Hall" } }).fix).toEqual(["location needs an address."]);
		expect(audit({ "@type": "Recipe", name: "Dal" }).fix).toEqual(["add image."]);
		expect(audit({ "@type": "VideoObject", name: "Clip" }).fix).toEqual(["add thumbnailUrl.", "add uploadDate."]);
		expect(audit({ "@type": "WebApplication", name: "App" }).fix).toEqual(["add offers.", "add one of aggregateRating, review."]);
		expect(audit({ "@type": "JobPosting", title: "Baker" }).fix.length).toBe(4);
	});
	test("a rating that stands alone must say what it rates", () => {
		expect(audit({ "@type": "AggregateRating", ratingValue: 4.4, reviewCount: 89 }).fix).toEqual(["add itemReviewed, because this rating is not inside the thing it rates."]);
		expect(audit({ "@type": "Product", name: "Mug", aggregateRating: { "@type": "AggregateRating", ratingValue: 4.4, reviewCount: 89 } }).fix).toEqual([]);
	});
	test("only the last breadcrumb step may leave out its address", () => {
		const steps = [{ "@type": "ListItem", position: 1, name: "Books" }, { "@type": "ListItem", position: 2, name: "Poetry" }];
		expect(audit({ "@type": "BreadcrumbList", itemListElement: steps }).fix).toEqual(["step 1 needs item, the address of that page. Only the last step may leave it out."]);
	});
});

describe("values", () => {
	test("dates, prices, currency, availability, addresses and durations", () => {
		const { fix } = audit({ "@type": "Product", name: "Mug", image: "/mug.jpg", offers: { "@type": "Offer", price: "₹1,299", priceCurrency: "Rs", availability: "in stock", priceValidUntil: "31/12/2026" } });
		expect(fix.length).toBe(5);
		expect(audit({ "@type": "VideoObject", name: "Clip", thumbnailUrl: "https://example.com/a.jpg", uploadDate: "2026-02-30", duration: "1:30" }).fix.length).toBe(2);
		expect(isIsoDate("2024-03-31T08:00:00+08:00")).toBe(true);
		expect(isIsoDate("March 3, 2026")).toBe(false);
	});
	test("type names are case-sensitive and the context must be schema.org", () => {
		expect(audit({ "@type": "product", name: "Mug" }).fix).toEqual(["type names are case-sensitive. Write Product, not product."]);
		expect(auditStructuredData([{ "@type": "WebSite", name: "A", url: "https://a.example" }]).general.length).toBe(1);
	});
});

describe("structure", () => {
	test("@graph entries are checked one by one and ids are followed", () => {
		const { findings } = auditStructuredData([{ ...ctx, "@graph": [{ "@type": "Person", "@id": "#me", name: "Asha", url: "https://a.example/asha" }, { "@type": "Article", headline: "x", image: "https://a.example/i.jpg", datePublished: "2026-01-02", dateModified: "2026-01-02", author: { "@id": "#me" } }] }]);
		expect(findings.map((finding) => finding.type)).toEqual(["Person", "Article"]);
		expect(findings[1]).toMatchObject({ fix: [], check: [] });
	});
	test("result types that Google has dropped are named", () => {
		expect(structuredDataReport([{ ...ctx, "@type": "FAQPage", mainEntity: [] }])).toContain("7 May 2026");
		expect(structuredDataReport([{ ...ctx, "@type": "HowTo", name: "x" }])).toContain("no longer shows how-to");
		expect(structuredDataReport([{ ...ctx, "@type": "WebSite", name: "A", url: "https://a.example", potentialAction: { "@type": "SearchAction" } }])).toContain("sitelinks search box");
	});
	test("a plain value is refused", () => {
		expect(() => auditStructuredData([5])).toThrow("must be a JSON object");
		expect(() => auditStructuredData([[]])).toThrow("empty list");
	});
});

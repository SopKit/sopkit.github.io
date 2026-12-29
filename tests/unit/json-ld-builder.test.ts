import { describe, expect, test } from "bun:test";
import { buildJsonLd, JSON_LD_FORMS, openingHours, scriptTag, startingForm } from "../../src/lib/seo-tools/json-ld-forms";
import { auditStructuredData } from "../../src/lib/seo-tools/structured-data-rules";

const form = (type: string) => JSON_LD_FORMS.find((entry) => entry.type === type)!;
const build = (type: string, values = {}, extra = "") => buildJsonLd(form(type), values, extra);

describe("JSON-LD builder", () => {
	test("every example is complete by Google's rules, but for the app rating we must not invent", () => {
		for (const entry of JSON_LD_FORMS) {
			const { findings, general } = auditStructuredData([buildJsonLd(entry, startingForm(entry), "")]);
			expect(general).toEqual([]);
			expect({ type: entry.type, fix: findings[0].fix }).toEqual({ type: entry.type, fix: entry.type === "SoftwareApplication" ? ["add one of aggregateRating, review."] : [] });
		}
	});
	test("empty fields and empty nested objects are left out", () => {
		expect(build("Product", { name: "Mug" })).toEqual({ "@context": "https://schema.org", "@type": "Product", name: "Mug" });
		expect(build("Organization", { name: "A", city: "Pune" })).toEqual({ "@context": "https://schema.org", "@type": "Organization", name: "A", address: { "@type": "PostalAddress", addressLocality: "Pune" } });
	});
	test("prices become numbers and a free app keeps its zero", () => {
		expect(build("Product", { name: "Mug", price: "499.50", currency: "INR", stock: "InStock" }).offers).toEqual({ "@type": "Offer", price: 499.5, priceCurrency: "INR", availability: "https://schema.org/InStock" });
		expect(build("SoftwareApplication", { name: "A", price: "0", currency: "INR" }).offers).toMatchObject({ price: 0 });
	});
	test("times become ISO 8601 durations", () => {
		expect(build("Recipe", { name: "Dal", prep: "10", cook: "25" })).toMatchObject({ prepTime: "PT10M", cookTime: "PT25M", totalTime: "PT35M" });
		expect(build("VideoObject", { name: "Clip", length: "1:02:05" }).duration).toBe("PT1H2M5S");
		expect(build("VideoObject", { name: "Clip", length: "2:05" }).duration).toBe("PT2M5S");
	});
	test("opening hours", () => {
		expect(openingHours("Mon-Wed 9:00-18:00\nsunday 10:00 to 14:00")).toEqual([
			{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday"], opens: "09:00", closes: "18:00" },
			{ "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "10:00", closes: "14:00" },
		]);
		expect(() => openingHours("daily 9-5")).toThrow("Mon-Sat 09:00-18:00");
	});
	test("extra properties are merged, bad ones are refused, and </script> cannot end the tag", () => {
		expect(build("WebSite", { name: "A" }, '{"inLanguage":"en-IN"}').inLanguage).toBe("en-IN");
		expect(() => build("WebSite", {}, "{inLanguage}")).toThrow("not valid JSON");
		expect(() => build("WebSite", {}, "[1]")).toThrow("one JSON object");
		const html = scriptTag(build("WebSite", { name: "</script><script>alert(1)" }));
		expect(html.match(/<\/script>/g)).toHaveLength(1);
		expect(JSON.parse(html.replace(/^<script[^>]*>|<\/script>\n$/g, "")).name).toBe("</script><script>alert(1)");
	});
});

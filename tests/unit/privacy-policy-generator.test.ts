import { describe, expect, test } from "bun:test";
import { buildPrivacyPolicy, PRACTICES, privacyTodo, type Practice, type PrivacyInput } from "../../src/lib/writers/privacy-policy";
import { findGaps } from "../../src/lib/writers/draft";

const none = Object.fromEntries(PRACTICES.map((p) => [p.id, false])) as Record<Practice, boolean>;
const base: PrivacyInput = {
	site: "Oak & Ink", url: "oakandink.example", owner: "Mira Sen", address: "", email: "privacy@oakandink.example", date: "2026-12-29", dateStyle: "dmy",
	practices: none, analyticsName: "Google Analytics", adsName: "Google AdSense", paymentName: "Razorpay", embedNames: "YouTube", otherProviders: "",
	retention: "We delete messages after one year", gdpr: false, california: false, sharesForAds: false, india: false, children: "none",
};
const withPractices = (...ids: Practice[]) => ({ ...none, ...Object.fromEntries(ids.map((id) => [id, true])) }) as Record<Practice, boolean>;

describe("privacy policy", () => {
	test("never claims a practice that is not ticked", () => {
		const text = buildPrivacyPolicy({ ...base, practices: withPractices("logs", "contact") });
		expect(text).not.toMatch(/cookie|newsletter|AdSense|Analytics|Razorpay|GDPR|California|India|security measures/i);
		expect(text).toContain("Personal data is stored on the servers of our web host.");
		expect(findGaps(text)).toEqual([]);
	});
	test("sections are numbered without holes", () => {
		const text = buildPrivacyPolicy({ ...base, practices: withPractices("logs", "analytics", "orders"), gdpr: true, california: true, india: true });
		const numbers = [...text.matchAll(/^(\d+)\. /gm)].map((m) => Number(m[1]));
		expect(numbers).toEqual(numbers.map((_, i) => i + 1));
		expect(text).toContain("Personal data goes to our web host, Google Analytics and Razorpay");
	});
	test("GDPR section covers the Article 13 items and marks the transfer gap", () => {
		const text = buildPrivacyPolicy({ ...base, practices: withPractices("newsletter"), gdpr: true });
		for (const word of ["legal grounds", "your consent (the newsletter)", "copy of your data", "erased", "restrict", "object", "portable", "withdraw", "complain", "standard contractual clauses"]) {
			expect(text).toContain(word);
		}
		expect(findGaps(text)).toEqual(["[countries]", "[safeguard, such as standard contractual clauses]"]);
	});
	test("AdSense wording appears only for Google ads", () => {
		expect(buildPrivacyPolicy({ ...base, practices: withPractices("ads") })).toContain("Third-party vendors, including Google, use cookies");
		expect(buildPrivacyPolicy({ ...base, practices: withPractices("ads"), adsName: "Carbon" })).toContain("supplied by Carbon");
	});
	test("the opt-out promise needs both ads and the sharing box", () => {
		const shared = { ...base, california: true, sharesForAds: true };
		expect(buildPrivacyPolicy({ ...shared, practices: withPractices("ads") })).toContain("Do Not Sell or Share");
		expect(buildPrivacyPolicy({ ...shared, practices: withPractices("contact") })).toContain("We do not sell your personal information");
	});
	test("warns when the draft promises something the site must do", () => {
		const todo = privacyTodo({ ...base, practices: withPractices("ads"), gdpr: true, california: true });
		expect(todo[0]).toContain("consent banner");
		expect(todo[1]).toContain("sharing");
		expect(privacyTodo({ ...base, practices: none })[0]).toContain("Nothing is ticked");
	});
});

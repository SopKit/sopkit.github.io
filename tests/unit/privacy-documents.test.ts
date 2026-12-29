import { describe, expect, it } from "bun:test";
import { anonymisationRecord } from "../../src/lib/privacy/anonymisation";
import { addHours, breachNotice, dateWords, EMPTY_FACTS, EXAMPLE_FACTS, gaps, NOTICE_KINDS } from "../../src/lib/privacy/breach-notice";
import { bannerCode, checkOptions, DEFAULT_OPTIONS, readableOn } from "../../src/lib/privacy/consent-snippet";
import { gmailNotes, previewDocument } from "../../src/lib/privacy/email-html";
import { POLICY_POINTS, scanPolicy } from "../../src/lib/privacy/policy-scan";
import { defaultRows, openItems, retentionPolicy } from "../../src/lib/privacy/retention";

describe("breach notices", () => {
	it("adds 72 hours across a year end without a time zone", () => {
		expect(addHours("2026-12-29T09:15", 72)).toBe("2027-01-01T09:15");
		expect(addHours("", 72)).toBeNull();
		expect(dateWords("2027-01-01T09:15")).toBe("1 January 2027, 09:15");
	});
	it("invents nothing: with no facts every statement is a visible gap", () => {
		for (const { value } of NOTICE_KINDS) {
			const text = breachNotice(value, EMPTY_FACTS);
			expect(text, value).not.toMatch(/undefined|cybersecurity experts|law enforcement|we have secured/i);
			expect(gaps(text).length, value).toBeGreaterThanOrEqual(5);
		}
	});
	it("covers the points of Article 33(3) and of rule 7(2)", () => {
		const authority = breachNotice("gdpr-authority", EXAMPLE_FACTS);
		for (const part of ["33(3)(a)", "33(3)(b)", "33(3)(c)", "33(3)(d)", "1,240", "1,611 orders"]) expect(authority).toContain(part);
		const board = breachNotice("dpdp-board", EXAMPLE_FACTS);
		for (const part of ["(i)", "(ii)", "(iii)", "(iv)", "(v)", "(vi)", "Location"]) expect(board).toContain(part);
		expect(gaps(breachNotice("gdpr-people", EXAMPLE_FACTS))).toEqual([]);
	});
});

describe("retention policy", () => {
	it("prints the rows and lists what is left to decide", () => {
		const text = retentionPolicy({ company: "Example Shop", owner: "Asha Menon", date: "2027-01-01", region: "in", rows: defaultRows("in", false) });
		expect(text).toContain("72 months from the due date of the annual return");
		expect(text).toContain("Effective from: 2027-01-01");
		expect(openItems(text)).toContain("[90 days]");
		expect(text).not.toContain("[company name]");
	});
	it("does not present HIPAA as a period for patient records", () => {
		const row = defaultRows("us", true).find((r) => r.data === "Patient records");
		expect(row?.reason).toContain("HIPAA itself sets no period");
	});
});

describe("privacy policy scan", () => {
	const text = "Example Shop Ltd, 1 High Street, is the controller. Write to privacy@example.com. We use your address to deliver orders. The legal basis is the performance of a contract. We share data with our payment service provider. We keep invoices for 6 years. You have the right to access, correct and delete your personal data.";
	const got = Object.fromEntries(scanPolicy(text).map((r) => [r.point.id, r.quote]));
	it("quotes the sentence behind each point", () => {
		expect(got.basis).toBe("The legal basis is the performance of a contract.");
		expect(got.retention).toBe("We keep invoices for 6 years.");
		expect(got.access).toContain("right to access");
	});
	it("reads other common wordings", () => {
		const other = Object.fromEntries(scanPolicy("We collect your name and address to deliver your order. We share your address with our delivery company.").map((r) => [r.point.id, r.quote]));
		expect(other.purpose).toContain("to deliver your order");
		expect(other.recipients).toContain("delivery company");
	});
	it("reports what is missing", () => {
		for (const id of ["dpo", "transfer", "object", "portability", "complain", "automated"]) expect(got[id], id).toBeNull();
	});
	it("finds nothing in unrelated text", () => {
		expect(scanPolicy("The cat sat on the mat. It was a sunny day in June.").filter((r) => r.quote)).toEqual([]);
		expect(POLICY_POINTS.length).toBe(16);
	});
});

describe("cookie banner code", () => {
	it("never ticks a box in advance and offers both answers alike", () => {
		const code = bannerCode(DEFAULT_OPTIONS);
		expect(code).toContain('"Reject all", { type: "button", onclick');
		expect(code).not.toMatch(/checked: true|by continuing/i);
	});
	it("cannot be broken by the texts", () => {
		const code = bannerCode({ ...DEFAULT_OPTIONS, message: '</script><script>alert("x")</script>' });
		expect(code.match(/<\/script>/g)).toHaveLength(1);
	});
	it("checks the settings", () => {
		expect(checkOptions(DEFAULT_OPTIONS)).toBeNull();
		expect(checkOptions({ ...DEFAULT_OPTIONS, policyUrl: "javascript:alert(1)" })).toContain("privacy policy address");
		expect(checkOptions({ ...DEFAULT_OPTIONS, categories: [] })).toContain("at least one");
		expect(readableOn("#1d4ed8")).toBe("#fff");
		expect(readableOn("#fde047")).toBe("#000");
	});
	it("writes Consent Mode v2 signals only if asked", () => {
		expect(bannerCode(DEFAULT_OPTIONS)).not.toContain("ad_user_data");
		expect(bannerCode({ ...DEFAULT_OPTIONS, googleConsentMode: true })).toContain("ad_user_data");
	});
});

describe("anonymisation record", () => {
	it("says that coded data is still personal data", () => {
		const text = anonymisationRecord({ dataset: "Orders", owner: "", date: "", purpose: "", rows: [{ field: "email", treatment: "pseudonymised" }, { field: "city", treatment: "generalised" }] });
		expect(text).toContain("Not anonymous. email remains linked");
		expect(text).not.toMatch(/risk level:? low|\[x\]/i);
	});
});

describe("email preview", () => {
	it("blocks remote content until the visitor allows it, and drops scripts", () => {
		const page = previewDocument({ html: '<p>Hi</p><script>alert(1)</script><img src="https://example.com/a.png">', dark: false, images: false });
		expect(page).toContain("img-src data:;");
		expect(page).not.toContain("alert(1)");
	});
	it("escapes plain text", () => expect(previewDocument({ html: "1 < 2 & 3", dark: false, images: false })).toContain("1 &lt; 2 &amp; 3"));
	it("lists what Gmail removes", () => {
		const titles = gmailNotes('<html><head><style>@media (width <= 600px){p{color:red}} @media (prefers-color-scheme: dark){p{color:#fff}}</style></head><body><img src="logo.png"></body></html>').map((n) => n.title);
		expect(titles).toEqual(["prefers-color-scheme", "Media query with < or >", "1 of 1 pictures without alt text", "A picture with a relative address"]);
		expect(gmailNotes("plain text")).toEqual([]);
		expect(gmailNotes('<p><img src="https://example.com/a.png" alt=""><img alt="" src=\'cid:logo\'></p>')).toEqual([]);
	});
});

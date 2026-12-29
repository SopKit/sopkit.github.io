import { describe, expect, test } from "bun:test";
import { buildProposal, formatMoney, parseItems, proposalTotals, type ProposalInput } from "../../src/lib/writers/proposal";
import { findGaps } from "../../src/lib/writers/draft";

const base: ProposalInput = {
	business: "Lena Park Design", contact: "", client: "Corner Bakery", project: "New ordering page", problem: "Orders come in by phone and get lost.",
	items: "Page design | 1,200\nBuild | $2,400.50\nStaff training: 300", currency: "$", taxName: "Sales tax", taxRate: "8", deposit: "40", start: "2027-01-11", weeks: "4",
	revisions: "2", excluded: "", validDays: "14", date: "2026-12-29", dateStyle: "mdy",
};

describe("proposal arithmetic", () => {
	test("reads prices after |, : or a dash", () => {
		expect(parseItems(base.items)).toEqual([
			{ name: "Page design", price: 1200 },
			{ name: "Build", price: 2400.5 },
			{ name: "Staff training", price: 300 },
		]);
		expect(parseItems("Logo – 500\nHosting (2 years)")).toEqual([{ name: "Logo", price: 500 }, { name: "Hosting (2 years)", price: null }]);
	});
	test("subtotal, tax, deposit and balance add up", () => {
		// 3900.50 + 8% (312.04) = 4212.54; 40% = 1685.016 -> 1685.02; balance 2527.52
		expect(proposalTotals(parseItems(base.items), 8, 40)).toEqual({ subtotal: 3900.5, tax: 312.04, total: 4212.54, deposit: 1685.02, balance: 2527.52 });
		expect(proposalTotals([{ name: "a", price: 0.1 }, { name: "b", price: 0.2 }], 0, 0).total).toBe(0.3);
	});
	test("rupees use Indian grouping", () => {
		expect(formatMoney(1250000, "₹")).toBe("₹12,50,000");
		expect(formatMoney(1250000, "USD")).toBe("USD 1,250,000");
		expect(formatMoney(99.5, "£")).toBe("£99.50");
	});
});

test("full proposal has no gaps and an empty one marks them", () => {
	const text = buildProposal(base);
	expect(findGaps(text)).toEqual([]);
	expect(text).toContain("Total: $4,212.54");
	expect(text).toContain("$1,685.02 (40%) before work starts, and $2,527.52 when it is finished.");
	expect(text).toContain("Work starts on January 11, 2027 and takes about 4 weeks.");
	const blank = buildProposal({ ...base, business: "", client: "", project: "", problem: "", items: "", date: "" });
	expect(findGaps(blank).length).toBeGreaterThanOrEqual(6);
	expect(blank).not.toMatch(/NaN|undefined/);
});

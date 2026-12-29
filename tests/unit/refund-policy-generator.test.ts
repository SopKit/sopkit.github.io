import { describe, expect, test } from "bun:test";
import { buildRefundPolicy, refundConflicts, type RefundInput } from "../../src/lib/writers/refund-policy";
import { findGaps } from "../../src/lib/writers/draft";

const base: RefundInput = {
	store: "Oak & Ink", email: "help@oak.example", address: "", date: "2026-12-29", dateStyle: "dmy", market: "uk",
	sold: { goods: true, digital: false, services: false }, windowDays: "30", refundDays: "14", postage: "buyer", opened: "tried", exchanges: false, excluded: "", officer: "",
};

describe("refund policy", () => {
	test("no conflicts for terms that meet the UK 14-day rules", () => {
		expect(refundConflicts(base)).toEqual([]);
		expect(findGaps(buildRefundPolicy(base))).toEqual([]);
	});
	test("a 7-day window, sealed-only returns and slow refunds clash in the UK and EU", () => {
		for (const market of ["uk", "eu"] as const) {
			const found = refundConflicts({ ...base, market, windowDays: "7", refundDays: "30", opened: "unused" });
			expect(found).toHaveLength(3);
			expect(found[0]).toContain("14 days");
		}
	});
	test("an excluded item with a comma stays on one line", () => {
		const text = buildRefundPolicy({ ...base, excluded: "Sealed hygiene items, once opened\nFood" });
		expect(text).toContain("- Sealed hygiene items, once opened\n- Food");
	});
	test("the same terms are allowed in the US", () => {
		const found = refundConflicts({ ...base, market: "us", windowDays: "0" });
		expect(found).toHaveLength(1);
		expect(found[0]).toContain("No federal law");
	});
	test("faulty goods are never cut off by the return window", () => {
		const text = buildRefundPolicy({ ...base, market: "india", windowDays: "0" });
		expect(text).toContain("Items that are faulty, damaged or not what you ordered are covered below.");
		expect(text).toContain("refund you");
		expect(findGaps(text)).toEqual(["[grievance officer's name]"]);
	});
	test("bad numbers are reported and shown as a gap", () => {
		const bad = { ...base, windowDays: "abc", refundDays: "-3" };
		expect(refundConflicts(bad)).toHaveLength(2);
		expect(findGaps(buildRefundPolicy(bad))).toEqual(["[number of days]"]);
	});
});

import { describe, expect, test } from "bun:test";
import { calculateSalary, incomeTax } from "../../src/lib/calculators/india-salary";

const beforeCess = (income: number, regime: "new" | "old" = "new") => {
	const t = incomeTax(income, regime);
	return Math.round(t.total - t.cess);
};

describe("income tax 2026-27", () => {
	test("new regime matches the government's Budget table", () => {
		// Tax payable before cess at these incomes, as published with the 2025 rates that still apply.
		for (const [income, tax] of [[800000, 0], [1200000, 0], [1600000, 120000], [2000000, 200000], [2400000, 300000], [5000000, 1080000]])
			expect(beforeCess(income)).toBe(tax);
	});
	test("marginal relief just above 12 lakh", () => {
		expect(beforeCess(1210000)).toBe(10000);
		// 60,000 + 15% of the excess overtakes the relief at 12,70,588
		expect(beforeCess(1270000)).toBe(70000);
		expect(beforeCess(1280000)).toBe(72000);
	});
	test("old regime slabs, rebate and age bands", () => {
		expect(beforeCess(500000, "old")).toBe(0);
		expect(beforeCess(500010, "old")).toBe(12502);
		expect(beforeCess(1000000, "old")).toBe(112500);
		expect(incomeTax(1000000, "old", "60-79").slabTax).toBe(110000);
		expect(incomeTax(1000000, "old", "80-plus").slabTax).toBe(100000);
	});
	test("surcharge with marginal relief", () => {
		// At 51 lakh: tax 11,10,000 + 10% = 12,21,000, but at 50 lakh it is 10,80,000, so 1,00,000 more is the most.
		expect(beforeCess(5100000)).toBe(1180000);
		// At 60 lakh the full 10% applies: 13,80,000 x 1.1
		expect(beforeCess(6000000)).toBe(1518000);
		// The new regime stops at 25%, the old one goes to 37%.
		const high = incomeTax(100000000, "new");
		expect(high.surcharge / high.slabTax).toBeCloseTo(0.25, 6);
		const old = incomeTax(100000000, "old");
		expect(old.surcharge / old.slabTax).toBeCloseTo(0.37, 6);
	});
});

describe("CTC to in-hand", () => {
	const input = {
		ctc: 1200000, bonus: 100000, basicPercent: 50, pfBasis: "full" as const, ctcIncludesPf: true, ctcIncludesGratuity: true,
		professionalTax: 2500, age: "under-60" as const, investments: 0, otherDeductions: 0,
	};
	test("takes the employer's PF and gratuity out of the CTC first", () => {
		const r = calculateSalary(input);
		// basic 5,50,000; PF 66,000 each; gratuity 5,50,000 x 15/26/12 = 26,442.31
		expect(r.basic).toBe(550000);
		expect(r.employeePf).toBeCloseTo(66000, 6);
		expect(r.gratuity).toBeCloseTo(26442.31, 2);
		expect(r.gross).toBeCloseTo(1107557.69, 2);
		expect(r.new.tax.total).toBe(0);
		expect(r.new.monthlyInHand).toBeCloseTo((1007557.69 - 66000 - 2500) / 12, 2);
		expect(r.new.bonusInHand).toBeCloseTo(100000, 6);
	});
	test("old regime counts PF, professional tax and capped investments", () => {
		const r = calculateSalary({ ...input, ctcIncludesPf: false, ctcIncludesGratuity: false, investments: 200000, otherDeductions: 100000 });
		// 12,00,000 - 50,000 - 2,500 - 1,50,000 - 1,00,000 = 8,97,500; tax 12,500 + 79,500 = 92,000 + cess
		expect(r.old.tax.taxableIncome).toBe(897500);
		expect(r.old.tax.total).toBeCloseTo(95680, 4);
		expect(r.better).toBe("new");
	});
	test("PF on the ceiling is 3,000 a month", () => {
		const r = calculateSalary({ ...input, ctc: 2400000, bonus: 0, pfBasis: "ceiling" });
		expect(r.employeePf).toBeCloseTo(36000, 6);
		expect(calculateSalary({ ...input, pfBasis: "none" }).employeePf).toBe(0);
	});
	test("12.75 lakh of gross salary has no tax in the new regime", () => {
		const r = calculateSalary({ ...input, ctc: 1275000, bonus: 0, ctcIncludesPf: false, ctcIncludesGratuity: false });
		expect(r.new.tax.total).toBe(0);
	});
});

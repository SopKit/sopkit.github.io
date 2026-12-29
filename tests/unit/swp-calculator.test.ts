import { describe, expect, it } from "bun:test";
import {
	calculateSwp,
	largestWithdrawal,
	monthlyRate,
	niceTicks,
	splitMonth,
	swpMonthlyCsv,
	swpYearlyCsv,
	yearlyFromMonthly,
	type SwpInput,
} from "@/lib/calculators/swp";

const base: SwpInput = {
	corpus: 5_000_000,
	withdrawal: 30_000,
	frequency: "monthly",
	annualReturn: 8,
	years: 20,
	stepUp: 0,
	timing: "start",
	rateMethod: "effective",
	inflation: 0,
};

/** Balance after n level withdrawals of w: the textbook annuity formula, not the simulation. */
function closedForm(p: number, w: number, i: number, n: number, timing: "start" | "end") {
	const g = (1 + i) ** n;
	return p * g - (w * (g - 1) * (timing === "start" ? 1 + i : 1)) / i;
}

describe("monthly rate", () => {
	it("separates effective annual from annual ÷ 12", () => {
		expect(monthlyRate(12, "nominal")).toBeCloseTo(0.01, 12);
		// Twelve months at 1% compound to 12.6825%.
		expect(yearlyFromMonthly(monthlyRate(12, "nominal"))).toBeCloseTo(12.6825, 4);
		expect(yearlyFromMonthly(monthlyRate(12, "effective"))).toBeCloseTo(12, 10);
	});
});

describe("level withdrawals", () => {
	it("matches the published 12 month table: ₹50,000 less ₹1,000 a month at 10% ÷ 12", () => {
		const r = calculateSwp({ ...base, corpus: 50_000, withdrawal: 1000, annualReturn: 10, years: 1, rateMethod: "nominal" });
		expect(Math.round(r.months[0].growth)).toBe(408);
		expect(Math.round(r.months[11].growth)).toBe(352);
		expect(r.totalWithdrawn).toBe(12_000);
	});

	it("matches the closed-form balance for both timings and both rate methods", () => {
		for (const timing of ["start", "end"] as const) {
			for (const rateMethod of ["effective", "nominal"] as const) {
				const r = calculateSwp({ ...base, timing, rateMethod });
				const i = rateMethod === "nominal" ? 0.08 / 12 : 1.08 ** (1 / 12) - 1;
				expect(r.finalValue).toBeCloseTo(closedForm(5_000_000, 30_000, i, 240, timing), 2);
				expect(r.depletionMonth).toBeNull();
				expect(r.withdrawalsPaid).toBe(240);
			}
		}
	});

	it("matches a quarterly plan at exactly 2% a quarter", () => {
		const annualReturn = (1.02 ** 4 - 1) * 100;
		for (const timing of ["start", "end"] as const) {
			const r = calculateSwp({ ...base, corpus: 10_000, withdrawal: 300, frequency: "quarterly", annualReturn, years: 5, timing });
			expect(r.finalValue).toBeCloseTo(closedForm(10_000, 300, 0.02, 20, timing), 6);
			expect(r.withdrawalsPaid).toBe(20);
		}
	});

	it("keeps the books balanced: corpus + growth = withdrawn + final value", () => {
		for (const withdrawal of [30_000, 60_000]) {
			const r = calculateSwp({ ...base, withdrawal, stepUp: 6, inflation: 5 });
			expect(5_000_000 + r.growth).toBeCloseTo(r.totalWithdrawn + r.finalValue, 3);
			expect(5_000_000 + r.real.growth).toBeCloseTo(r.real.totalWithdrawn + r.real.finalValue, 3);
			expect(r.years.reduce((sum, y) => sum + y.growth, 0)).toBeCloseTo(r.growth, 3);
			for (const y of r.years) expect(y.opening + y.growth - y.withdrawn).toBeCloseTo(y.closing, 4);
			for (const y of r.years) expect(y.real.opening + y.real.growth - y.real.withdrawn).toBeCloseTo(y.real.closing, 4);
		}
	});
});

describe("running out", () => {
	it("follows a hand-worked yearly plan paid at the end of the year", () => {
		// 1000 → 1100 - 500 = 600 → 660 - 500 = 160 → 176, all of it paid out.
		const r = calculateSwp({ ...base, corpus: 1000, withdrawal: 500, frequency: "yearly", annualReturn: 10, years: 5, timing: "end" });
		expect(r.depletionMonth).toBe(36);
		expect(r.lastPayment).toBeCloseTo(176, 8);
		expect(r.lastPlanned).toBe(500);
		expect(r.totalWithdrawn).toBeCloseTo(1176, 8);
		expect(r.growth).toBeCloseTo(176, 8);
		expect(r.finalValue).toBe(0);
		expect(r.withdrawalsPaid).toBe(3);
		expect(r.withdrawalsPlanned).toBe(5);
	});

	it("follows the same plan paid at the start of the year", () => {
		// 500 → 550 - 500 = 50 → 55 paid in month 25.
		const r = calculateSwp({ ...base, corpus: 1000, withdrawal: 500, frequency: "yearly", annualReturn: 10, years: 5, timing: "start" });
		expect(r.depletionMonth).toBe(25);
		expect(r.lastPayment).toBeCloseTo(55, 8);
		expect(r.totalWithdrawn).toBeCloseTo(1055, 8);
	});

	it("does not call a plan failed when the last planned payment empties it", () => {
		const exact = { ...base, corpus: 1200, withdrawal: 100, annualReturn: 0 };
		expect(calculateSwp({ ...exact, years: 1 })).toMatchObject({ depletionMonth: null, finalValue: 0, totalWithdrawn: 1200 });
		expect(calculateSwp({ ...exact, years: 2 })).toMatchObject({ depletionMonth: 12, lastPayment: 100, lastPlanned: 100 });
	});

	it("handles a first withdrawal larger than the corpus", () => {
		expect(calculateSwp({ ...base, corpus: 1000, withdrawal: 5000 })).toMatchObject({ depletionMonth: 1, lastPayment: 1000, totalWithdrawn: 1000, finalValue: 0 });
	});

	it("runs out in the month the closed-form life predicts", () => {
		// n = -ln(1 - P·i / W) / ln(1 + i) for payments at the end of the month.
		const i = 0.08 / 12;
		const life = -Math.log(1 - (5_000_000 * i) / 50_000) / Math.log(1 + i);
		const r = calculateSwp({ ...base, withdrawal: 50_000, timing: "end", rateMethod: "nominal", years: 30 });
		expect(r.depletionMonth).toBe(Math.ceil(life));
	});
});

describe("yearly increase", () => {
	it("raises the amount once every twelve months", () => {
		const r = calculateSwp({ ...base, corpus: 1000, withdrawal: 100, frequency: "yearly", annualReturn: 0, years: 3, stepUp: 10 });
		expect(r.years.map((y) => Math.round(y.withdrawn * 100) / 100)).toEqual([100, 110, 121]);
		expect(r.finalValue).toBeCloseTo(669, 8);
	});
});

describe("today's money", () => {
	it("keeps a withdrawal that rises with inflation worth the same", () => {
		// 10% growth, 10% inflation, 10% increase: ten real payments of 100 use up exactly 1000.
		const r = calculateSwp({ ...base, corpus: 1000, withdrawal: 100, frequency: "yearly", annualReturn: 10, years: 10, stepUp: 10, inflation: 10 });
		for (const m of r.months.filter((row) => row.withdrawal > 0)) expect(m.realWithdrawal).toBeCloseTo(100, 6);
		expect(r.real.totalWithdrawn).toBeCloseTo(1000, 6);
		expect(r.real.growth).toBeCloseTo(0, 6);
		expect(r.finalValue).toBeCloseTo(0, 5);
		expect(r.depletionMonth).toBeNull();
	});

	it("shows what a flat withdrawal buys in later years", () => {
		// 5% inflation: the first payment of year 3 is two years away, 100 / 1.1025.
		const plan = { ...base, corpus: 10_000, withdrawal: 100, annualReturn: 0, years: 3, inflation: 5 };
		const start = calculateSwp(plan).years;
		expect(start[0].realPlanned).toBeCloseTo(100, 10);
		expect(start[2].realPlanned).toBeCloseTo(100 / 1.1025, 8);
		const end = calculateSwp({ ...plan, frequency: "yearly", timing: "end" }).years;
		expect(end[1].realPlanned).toBeCloseTo(100 / 1.1025, 8);
	});

	it("equals the future figures when inflation is zero", () => {
		const r = calculateSwp(base);
		expect(r.real.totalWithdrawn).toBeCloseTo(r.totalWithdrawn, 6);
		expect(r.real.finalValue).toBeCloseTo(r.finalValue, 6);
	});
});

describe("largest withdrawal", () => {
	it("matches the standard loan payment: 100,000 at 6% ÷ 12 for 30 years is 599.55", () => {
		const plan = { ...base, corpus: 100_000, annualReturn: 6, years: 30, rateMethod: "nominal" as const };
		expect(largestWithdrawal({ ...plan, timing: "end" })).toBeCloseTo(599.55, 2);
		expect(largestWithdrawal({ ...plan, timing: "start" })).toBeCloseTo(599.55 / 1.005, 2);
	});

	it("matches the growing annuity formula for a yearly plan", () => {
		const expected = (1_000_000 * (0.08 - 0.05)) / (1 - (1.05 / 1.08) ** 20);
		expect(largestWithdrawal({ ...base, corpus: 1_000_000, frequency: "yearly", timing: "end", stepUp: 5 })).toBeCloseTo(expected, 6);
	});

	it("empties the corpus on the last payment, and one rupee more fails", () => {
		for (const frequency of ["monthly", "quarterly", "yearly"] as const) {
			for (const timing of ["start", "end"] as const) {
				const plan = { ...base, frequency, timing, stepUp: 5, years: 25 };
				const most = largestWithdrawal(plan);
				const exact = calculateSwp({ ...plan, withdrawal: Math.floor(most) });
				expect(exact.depletionMonth).toBeNull();
				expect(exact.finalValue / 5_000_000).toBeLessThan(0.001);
				expect(calculateSwp({ ...plan, withdrawal: most + 1 }).depletionMonth).not.toBeNull();
			}
		}
	});

	it("can leave the starting corpus untouched", () => {
		// Taking the year's growth at the end of each year: 8% of 50 lakh.
		const plan = { ...base, frequency: "yearly" as const, timing: "end" as const };
		expect(largestWithdrawal(plan, 5_000_000)).toBeCloseTo(400_000, 4);
		expect(largestWithdrawal({ ...plan, annualReturn: 0 }, 5_000_000)).toBe(0);
	});

	it("is a plain division when nothing grows", () => {
		expect(largestWithdrawal({ ...base, corpus: 120_000, annualReturn: 0, years: 10 })).toBeCloseTo(1000, 8);
	});
});

describe("order of returns", () => {
	it("applies each year's own return", () => {
		const r = calculateSwp({ ...base, corpus: 1000, withdrawal: 100, frequency: "yearly", timing: "end", years: 2, yearReturns: [-20, 10] });
		// 800 - 100 = 700 → 770 - 100 = 670
		expect(r.finalValue).toBeCloseTo(670, 8);
	});

	it("hurts more when the bad year comes first", () => {
		const good = Array<number>(19).fill(8);
		const first = calculateSwp({ ...base, yearReturns: [-20, ...good] });
		const last = calculateSwp({ ...base, yearReturns: [...good, -20] });
		expect(first.finalValue).toBeLessThan(last.finalValue);
	});
});

describe("display helpers", () => {
	it("splits a month into year and month", () => {
		expect(splitMonth(1)).toEqual({ year: 1, monthOfYear: 1 });
		expect(splitMonth(12)).toEqual({ year: 1, monthOfYear: 12 });
		expect(splitMonth(142)).toEqual({ year: 12, monthOfYear: 10 });
	});

	it("picks round ticks that cover the largest value", () => {
		expect(niceTicks(7_200_000)).toEqual([0, 2_000_000, 4_000_000, 6_000_000, 8_000_000]);
		expect(niceTicks(0)).toEqual([0, 1]);
		for (const max of [3, 99, 12_345, 9.9e12]) {
			const ticks = niceTicks(max);
			expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(max * 0.999);
			expect(ticks.length).toBeLessThanOrEqual(6);
		}
	});

	it("writes CSV files a spreadsheet can read", () => {
		const r = calculateSwp({ ...base, corpus: 1000, withdrawal: 100, frequency: "yearly", timing: "end", annualReturn: 10, years: 2 });
		const yearly = swpYearlyCsv(r, "INR").trim().split("\r\n");
		expect(yearly).toHaveLength(3);
		expect(yearly[1]).toBe("1,1000.00,100.00,100.00,100.00,1000.00,100.00,100.00,1000.00");
		const monthly = swpMonthlyCsv(r, "INR").trim().split("\r\n");
		expect(monthly).toHaveLength(25);
		expect(monthly[12].startsWith("12,")).toBe(true);
		for (const line of yearly) expect(line.split(",")).toHaveLength(9);
	});
});

import { describe, expect, test } from "bun:test";
import { formatAmount, METRICS, revenueProjection, tieredCommission, wilsonInterval } from "../../src/lib/business/metrics";

const run = (metric: string, mode: string, values: Record<string, number | null>) => {
	const m = METRICS[metric].modes.find((x) => x.value === mode)!;
	const empty = Object.fromEntries(m.fields.map((f) => [f.key, null]));
	return Object.fromEntries(m.run({ ...empty, ...values }).rows.map((r) => [r.label, r.value]));
};

describe("business metrics", () => {
	test("markup and margin", () => {
		expect(run("markup", "price", { cost: 60, markup: 50 })).toMatchObject({ "Selling price": "90.00", Margin: "33.33%", "Profit per unit": "30.00" });
		expect(run("markup", "margin", { cost: 60, margin: 40 })).toMatchObject({ "Selling price": "100.00", Markup: "66.67%" });
		expect(run("markup", "cost", { price: 90, markup: 50 })).toMatchObject({ "Cost per unit": "60.00" });
		expect(run("markup", "markup", { cost: 60, price: 45 })).toMatchObject({ Markup: "-25%", "Loss per unit": "15.00" });
		expect(() => run("markup", "margin", { cost: 60, margin: 100 })).toThrow();
	});
	test("commission", () => {
		expect(run("commission", "flat", { sales: 12000, rate: 8, base: 2000, target: 5000 })).toEqual({
			Commission: "960.00", "Commission + base pay": "2,960.00", "Sales needed for the total you want": "37,500.00",
		});
		// 25,000 x 5% + 35,000 x 8% + 20,000 x 10% = 1,250 + 2,800 + 2,000
		const bands = tieredCommission(80000, [{ upTo: 25000, rate: 5 }, { upTo: 60000, rate: 8 }, { upTo: Infinity, rate: 10 }]);
		expect(bands.map((b) => b.commission)).toEqual([1250, 2800, 2000]);
	});
	test("revenue", () => {
		// 6000 x (1.05^12 - 1) / 0.05
		expect(revenueProjection(6000, 5, 12).reduce((a, b) => a + b, 0)).toBeCloseTo(95502.76, 2);
		expect(run("revenue", "target", { target: 10000, price: 30, days: 30 })).toMatchObject({ "Units to sell": "334", "Revenue from those units": "10,020.00" });
	});
	test("conversion rate", () => {
		expect(run("conversion-rate", "rate", { conversions: 145, visitors: 3500 })["Conversion rate"]).toBe("4.14%");
		// Newcombe (1998), Statistics in Medicine 17:857-872: 81 of 263, Wilson score 0.2553 to 0.3662
		const [low, high] = wilsonInterval(81, 263);
		expect(low).toBeCloseTo(25.53, 2);
		expect(high).toBeCloseTo(36.62, 2);
		expect(run("conversion-rate", "visitors", { goal: 250, rate: 4.14 })["Visitors needed"]).toBe("6,039");
		expect(() => run("conversion-rate", "rate", { conversions: 5, visitors: 4 })).toThrow();
	});
	test("CTR, CPC and ROAS", () => {
		expect(run("ctr", "ctr", { clicks: 180, impressions: 9000 })["Click-through rate"]).toBe("2%");
		expect(run("ctr", "impressions", { clicks: 1000, rate: 2 })["Impressions needed"]).toBe("50,000");
		expect(run("cpc", "cpc", { spend: 500, clicks: 2000, rate: 2.5 })).toEqual({ "Cost per click": "0.25", "Cost per conversion": "10.00" });
		expect(run("cpc", "clicks", { budget: 750, cpc: 0.6 })["Clicks you can buy"]).toBe("1,250");
		expect(run("cpc", "max", { cpa: 20, rate: 3 })["Highest cost per click"]).toBe("0.60");
		expect(run("roas", "roas", { revenue: 3500, spend: 1000, margin: 40 })).toMatchObject({ ROAS: "3.5x", "Break-even ROAS": "2.5x", "Profit after ad spend": "400.00" });
	});
	test("very small costs are not shown as zero", () => {
		expect(formatAmount(1 / 1000)).toBe("0.001");
		expect(formatAmount(0)).toBe("0.00");
		expect(formatAmount(0.0045)).toBe("0.0045");
	});
});

import { describe, expect, it } from "bun:test";
import { PAYPAL_SCHEDULES, chargeFor, feeOn } from "@/lib/calculators/paypal-fees";

const rate = (country: string, id: string) => PAYPAL_SCHEDULES.find((s) => s.id === country)?.rates.find((r) => r.id === id);

describe("PayPal fees", () => {
	it("carries the figures on PayPal's US schedule of 23 November 2026 and UK schedule of 1 October 2026", () => {
		expect(rate("us", "checkout")).toMatchObject({ percent: 3.49, fixed: 0.49 });
		expect(rate("us", "card")).toMatchObject({ percent: 2.99, fixed: 0.49 });
		expect(rate("us", "goods")).toMatchObject({ percent: 2.99, fixed: 0 });
		expect(rate("us", "qr")).toMatchObject({ percent: 2.29, fixed: 0.09 });
		expect(rate("uk", "standard")).toMatchObject({ percent: 2.9, fixed: 0.3 });
	});
	it("takes 3.98 from a 100 dollar checkout payment", () => {
		const r = feeOn(100, 3.49, 0.49);
		expect([r.fee, r.net]).toEqual([3.98, 96.02]);
		expect(r.effectivePercent).toBeCloseTo(3.98, 10);
	});
	it("adds 1.5% for a buyer abroad", () => {
		expect(feeOn(100, 3.49 + 1.5, 0.49).fee).toBe(5.48);
	});
	it("finds the smallest charge that leaves the wanted amount", () => {
		// (100 + 0.49) / 0.9651 = 104.1239
		expect(chargeFor(100, 3.49, 0.49)).toBe(104.12);
		for (const net of [0.5, 9.99, 25, 100, 1234.56, 50_000]) {
			const c = chargeFor(net, 3.49, 0.49);
			expect(feeOn(c, 3.49, 0.49).net).toBeGreaterThanOrEqual(net);
			expect(feeOn(Math.round(c * 100 - 1) / 100, 3.49, 0.49).net).toBeLessThan(net);
		}
	});
});

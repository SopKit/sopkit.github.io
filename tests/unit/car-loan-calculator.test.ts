import { describe, expect, it } from "bun:test";
import { monthlyPayment } from "@/lib/calculators/loans";

describe("car loan payment", () => {
	it("agrees with the annuity table: 60 months at 8% costs $20.28 per $1,000", () => {
		// Present value factor at 0.6667% for 60 periods is 49.31843, and 1000 ÷ 49.31843 = 20.2764.
		expect(monthlyPayment(1000, 8, 60)).toBeCloseTo(20.2764, 4);
		expect(monthlyPayment(27_000, 8, 60)).toBeCloseTo(547.46, 2);
	});

	it("agrees with the annuity table at 6% for 48 months, $23.49 per $1,000", () => {
		expect(monthlyPayment(1000, 6, 48)).toBeCloseTo(23.49, 2);
	});
});

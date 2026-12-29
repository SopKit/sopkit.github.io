import { describe, expect, it } from "bun:test";
import { roundToCents } from "@/lib/calculators/finance-input";
import { addVat, removeVat } from "@/lib/calculators/vat";

describe("VAT", () => {
	it("adds and removes the UK standard rate", () => {
		expect(addVat(100, 20)).toEqual({ net: 100, vat: 20, gross: 120 });
		// At 20% the VAT inside a gross price is one sixth.
		expect(removeVat(120, 20)).toEqual({ net: 100, vat: 20, gross: 120 });
		expect(removeVat(60, 20).vat).toBe(10);
	});

	it("handles the reduced and zero rates", () => {
		// At 5% the VAT inside a gross price is 1/21.
		expect(removeVat(210, 5)).toEqual({ net: 200, vat: 10, gross: 210 });
		expect(addVat(45.5, 0)).toEqual({ net: 45.5, vat: 0, gross: 45.5 });
	});

	it("keeps net + VAT equal to gross after rounding", () => {
		for (const [amount, rate] of [[9.99, 20], [0.05, 20], [1234.56, 5], [19.99, 23], [7.77, 17.5]]) {
			for (const r of [addVat(amount, rate), removeVat(amount, rate)]) {
				expect(roundToCents(r.net + r.vat)).toBe(r.gross);
			}
		}
		expect(roundToCents(1.005)).toBe(1.01);
	});
});

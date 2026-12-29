import { describe, expect, it } from "bun:test";
import { CURRENCIES, convert, crossRate, rateText, readRates } from "@/lib/calculators/currency";

// Reference rates for 29 December 2026 as returned by api.frankfurter.dev/v2/rates?base=EUR.
const day = (quote: string, rate: number, date = "2026-12-29") => ({ date, base: "EUR", quote, rate });
const payload = [day("USD", 1.0675), day("INR", 99.71), day("KWD", 0.33227), day("VND", 27755), day("GBP", 0.83, "2026-12-28"), day("JPY", 173), day("AUD", 1.6), day("CAD", 1.5), day("CHF", 0.93), day("SEK", 11.2)];

describe("currency conversion", () => {
	const table = readRates([...payload, { quote: "BAD", rate: "x", date: "2026-12-29" }]);
	it("goes through the euro in both directions", () => {
		expect(crossRate(table, "EUR", "USD")?.rate).toBe(1.0675);
		expect(crossRate(table, "USD", "EUR")?.rate).toBeCloseTo(0.93677, 5);
		expect(crossRate(table, "USD", "INR")?.rate).toBeCloseTo(93.405, 3);
		expect(crossRate(table, "USD", "USD")?.rate).toBe(1);
	});
	it("reports the older date of a pair and refuses unknown currencies", () => {
		expect(crossRate(table, "USD", "GBP")?.date).toBe("2026-12-28");
		expect(crossRate(table, "USD", "BAD")).toBeNull();
	});
	it("takes the markup off the result", () => {
		expect(convert(1000, 0.92, 3)).toBeCloseTo(892.4, 10);
	});
	it("prints rates without exponents", () => {
		expect(rateText(0.000036029)).toBe("0.000036029");
		expect(rateText(93.40515)).toBe("93.405");
		expect(rateText(27755.4)).toBe("27755");
	});
	it("rejects an answer that is not a rate list", () => {
		expect(() => readRates({ message: "not found" })).toThrow();
	});
	it("lists every currency once", () => {
		expect(new Set(CURRENCIES.map(([c]) => c)).size).toBe(CURRENCIES.length);
	});
});

import { describe, expect, it } from "bun:test";
import { parseNumber, readOr, roundTo } from "@/lib/calculators/daily-money";
import { originalPrice, percentOff, salePrice } from "@/lib/calculators/discount";

describe("number boxes", () => {
	it("reads the ways people write prices", () => {
		expect(parseNumber("1,299.50")).toBe(1299.5);
		expect(parseNumber("$45")).toBe(45);
		expect(parseNumber("₹1,25,000")).toBe(125000);
		expect(parseNumber("1,000")).toBe(1000);
		expect(parseNumber("12,50")).toBe(12.5);
		expect(parseNumber("25%")).toBe(25);
		expect(parseNumber("abc")).toBeNull();
		expect(parseNumber("1.2.3")).toBeNull();
		expect(readOr("", 0)).toBe(0);
	});
	it("rounds halves up even when binary fractions fall short", () => {
		expect(roundTo(1.005)).toBe(1.01);
		expect(roundTo(4.455)).toBe(4.46);
		expect(roundTo(-2.345)).toBe(-2.35);
	});
});

describe("discounts", () => {
	it("takes 25% off 80", () => {
		expect(salePrice(80, 25)).toEqual({ afterDiscount: 60, saved: 20, combinedPercent: 25, tax: 0, total: 60 });
	});
	it("stacks a second discount on the reduced price, then adds tax", () => {
		const r = salePrice(80, 25, 10, 8.25);
		expect(r.afterDiscount).toBe(54);
		expect(r.combinedPercent).toBeCloseTo(32.5, 10);
		expect(r.tax).toBe(4.46);
		expect(r.total).toBe(58.46);
	});
	it("works backwards", () => {
		expect(percentOff(80, 60)).toBe(25);
		expect(percentOff(60, 80)).toBeCloseTo(-33.333, 3);
		expect(originalPrice(60, 25)).toBe(80);
	});
});

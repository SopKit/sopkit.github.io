import { describe, expect, it } from "bun:test";
import { FUEL_UNITS, fromKmPerLitre, fuelEconomyReport, toKmPerLitre } from "@/lib/calculators/fuel-economy";

const to = (v: number, a: string, b: string) => fromKmPerLitre(toKmPerLitre(v, a), b);

describe("fuel economy", () => {
	it("uses the usual constants 235.215 and 282.481", () => {
		expect(to(1, "MPG (US)", "L/100 km")).toBeCloseTo(235.215, 3);
		expect(to(1, "MPG (UK, imperial)", "L/100 km")).toBeCloseTo(282.481, 3);
		expect(to(10, "L/100 km", "MPG (US)")).toBeCloseTo(23.5215, 4);
		expect(to(30, "MPG (US)", "MPG (UK, imperial)")).toBeCloseTo(36.0285, 4);
		expect(to(25, "MPG (US)", "Gallons per 100 miles (US)")).toBeCloseTo(4, 10);
	});
	it("comes back to the same number through every unit", () => {
		for (const a of FUEL_UNITS) for (const b of FUEL_UNITS) expect(to(to(7.3, a, b), b, a)).toBeCloseTo(7.3, 9);
	});
	it("refuses zero", () => {
		expect(() => fuelEconomyReport(0, "MPG (US)")).toThrow("above 0");
	});
});

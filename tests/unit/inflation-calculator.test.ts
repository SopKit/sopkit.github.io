import { describe, expect, it } from "bun:test";
import { averageRate, buyingPower, convertDollars, CPI_FIRST_YEAR, CPI_LAST_YEAR, futureCost, usCpi } from "@/lib/calculators/inflation";

describe("steady inflation", () => {
	it("compounds yearly, by hand", () => {
		// 100 → 110 → 121
		expect(futureCost(100, 10, 2)).toBeCloseTo(121, 8);
		expect(buyingPower(121, 10, 2)).toBeCloseTo(100, 8);
	});

	it("finds the average rate between two prices", () => {
		expect(averageRate(100, 121, 2)).toBeCloseTo(10, 8);
		expect(averageRate(200, 100, 1)).toBeCloseTo(-50, 8);
	});
});

describe("US CPI-U annual averages", () => {
	it("covers every year from 1913 to 2025", () => {
		expect(CPI_FIRST_YEAR).toBe(1913);
		expect(CPI_LAST_YEAR).toBe(2025);
	});

	it.each([
		// BLS three-decimal annual averages, rounded to one.
		[1913, 9.9],
		[1950, 24.1],
		[1980, 82.4],
		[1983, 99.6],
		[1990, 130.7],
		[2000, 172.2],
		[2010, 218.1],
		[2015, 237.0],
		[2020, 258.8],
		[2023, 304.7],
		[2025, 321.9],
	])("has the published index for %d", (year, index) => {
		expect(usCpi(year)).toBe(index);
	});

	it("averages about 100 over the 1982-84 base period", () => {
		expect((usCpi(1982) + usCpi(1983) + usCpi(1984)) / 3).toBeCloseTo(100, 1);
	});

	it("converts both ways and rejects years outside the table", () => {
		expect(convertDollars(100, 1990, 2025)).toBeCloseTo((321.9 / 130.7) * 100, 8);
		expect(convertDollars(convertDollars(50, 1970, 2000), 2000, 1970)).toBeCloseTo(50, 8);
		expect(usCpi(1912)).toBeNaN();
		expect(usCpi(2026)).toBeNaN();
	});
});

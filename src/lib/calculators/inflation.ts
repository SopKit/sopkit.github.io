// Inflation three ways: a steady assumed rate, the average rate between two
// prices, and US consumer prices since 1913.

/** Cost after `years` of steady inflation. */
export function futureCost(amount: number, ratePercent: number, years: number): number {
	return amount * (1 + ratePercent / 100) ** years;
}

/** What `amount` held as cash will buy, in today's prices. */
export function buyingPower(amount: number, ratePercent: number, years: number): number {
	return amount / (1 + ratePercent / 100) ** years;
}

/** Average yearly rise between two prices. */
export function averageRate(priceThen: number, priceNow: number, years: number): number {
	return ((priceNow / priceThen) ** (1 / years) - 1) * 100;
}

export const CPI_FIRST_YEAR = 1913;

/**
 * CPI-U, US city average, all items, 1982-84 = 100, annual averages from 1913 to
 * 2025. Bureau of Labor Statistics figures as published by the Federal Reserve
 * Bank of Minneapolis (read December 2026). Append one number each January.
 */
const US_CPI = [
	9.9, 10.0, 10.1, 10.9, 12.8, 15.0, 17.3, 20.0, 17.9, 16.8, 17.1, 17.1, 17.5, 17.7, 17.4, 17.2, 17.2, 16.7, 15.2, 13.6, 12.9,
	13.4, 13.7, 13.9, 14.4, 14.1, 13.9, 14.0, 14.7, 16.3, 17.3, 17.6, 18.0, 19.5, 22.3, 24.0, 23.8, 24.1, 26.0, 26.6, 26.8, 26.9,
	26.8, 27.2, 28.1, 28.9, 29.2, 29.6, 29.9, 30.3, 30.6, 31.0, 31.5, 32.5, 33.4, 34.8, 36.7, 38.8, 40.5, 41.8, 44.4, 49.3, 53.8,
	56.9, 60.6, 65.2, 72.6, 82.4, 90.9, 96.5, 99.6, 103.9, 107.6, 109.6, 113.6, 118.3, 124.0, 130.7, 136.2, 140.3, 144.5, 148.2,
	152.4, 156.9, 160.5, 163.0, 166.6, 172.2, 177.1, 179.9, 184.0, 188.9, 195.3, 201.6, 207.3, 215.3, 214.5, 218.1, 224.9, 229.6,
	233.0, 236.7, 237.0, 240.0, 245.1, 251.1, 255.7, 258.8, 271.0, 292.7, 304.7, 313.7, 321.9,
];

export const CPI_LAST_YEAR = CPI_FIRST_YEAR + US_CPI.length - 1;

/** The index for a year, or NaN outside the table. */
export function usCpi(year: number): number {
	return US_CPI[year - CPI_FIRST_YEAR] ?? Number.NaN;
}

/** Dollars of one year in the prices of another. */
export function convertDollars(amount: number, fromYear: number, toYear: number): number {
	return (amount * usCpi(toYear)) / usCpi(fromYear);
}

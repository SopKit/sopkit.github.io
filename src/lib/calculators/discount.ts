import { roundTo } from "./daily-money";

export interface SalePrice {
	afterDiscount: number;
	saved: number;
	combinedPercent: number;
	tax: number;
	total: number;
}

/** Second discount comes off the already reduced price; tax is charged on the reduced price. */
export function salePrice(price: number, percentOff: number, extraPercentOff = 0, taxPercent = 0): SalePrice {
	const keep = (1 - percentOff / 100) * (1 - extraPercentOff / 100);
	const afterDiscount = roundTo(price * keep);
	const tax = roundTo((afterDiscount * taxPercent) / 100);
	return {
		afterDiscount,
		saved: roundTo(price - afterDiscount),
		combinedPercent: (1 - keep) * 100,
		tax,
		total: roundTo(afterDiscount + tax),
	};
}

/** Percent off between two prices; negative when the "sale" price is higher. */
export function percentOff(original: number, sale: number): number {
	return ((original - sale) / original) * 100;
}

/** Price before the discount was taken. */
export function originalPrice(sale: number, percent: number): number {
	return roundTo(sale / (1 - percent / 100));
}

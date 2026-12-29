import { roundTo } from "./daily-money";

export interface MarginResult {
	grossProfit: number;
	/** Null when the price is zero. */
	grossMargin: number | null;
	/** Null when the cost is zero. */
	markup: number | null;
	netProfit: number;
	netMargin: number | null;
}

export function marginFrom(cost: number, price: number, otherCosts = 0): MarginResult {
	const gross = price - cost;
	const net = gross - otherCosts;
	return {
		grossProfit: roundTo(gross),
		grossMargin: price > 0 ? (gross / price) * 100 : null,
		markup: cost > 0 ? (gross / cost) * 100 : null,
		netProfit: roundTo(net),
		netMargin: price > 0 ? (net / price) * 100 : null,
	};
}

/** Price that leaves `marginPercent` of itself after all costs. */
export const priceForMargin = (costs: number, marginPercent: number) => costs / (1 - marginPercent / 100);
export const priceForMarkup = (costs: number, markupPercent: number) => costs * (1 + markupPercent / 100);

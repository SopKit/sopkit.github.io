import { roundTo } from "./daily-money";

export type Rounding = "none" | "total" | "share";

export interface ShareGroup {
	people: number;
	amount: number;
}

export interface TipSplit {
	tip: number;
	total: number;
	/** What the tip works out to after rounding, as a percent of the tipped amount. */
	effectivePercent: number;
	/** One or two groups; amounts always add up to `total` exactly. */
	shares: ShareGroup[];
}

const cents = (value: number) => Math.round(roundTo(value) * 100);

/** Splits whole cents between people so that nothing is lost: some pay one cent more. */
export function splitCents(totalCents: number, people: number): ShareGroup[] {
	const low = Math.floor(totalCents / people);
	const extra = totalCents - low * people;
	if (extra === 0) return [{ people, amount: low / 100 }];
	return [
		{ people: extra, amount: (low + 1) / 100 },
		{ people: people - extra, amount: low / 100 },
	];
}

/**
 * Equal split. `taxInBill` is left out of the amount the tip is worked out on.
 * Rounding only ever goes up, and the difference goes to the tip.
 */
export function splitEvenly(bill: number, tipPercent: number, people: number, rounding: Rounding = "none", taxInBill = 0): TipSplit {
	const base = roundTo(bill - taxInBill);
	const billCents = cents(bill);
	let totalCents = billCents + cents((base * tipPercent) / 100);
	if (rounding === "total") totalCents = Math.ceil(totalCents / 100) * 100;
	if (rounding === "share") totalCents = Math.ceil(totalCents / (people * 100)) * 100 * people;
	const tip = (totalCents - billCents) / 100;
	return {
		tip,
		total: totalCents / 100,
		effectivePercent: base > 0 ? (tip / base) * 100 : 0,
		shares: splitCents(totalCents, people),
	};
}

export interface OrderShare {
	own: number;
	extras: number;
	pays: number;
}

export interface OrderSplit {
	food: number;
	tip: number;
	total: number;
	shares: OrderShare[];
}

/** Each person pays for their own order plus a share of tax and tip in proportion to it. */
export function splitByOrder(orders: number[], extraCharges: number, tipPercent: number): OrderSplit {
	const own = orders.map(cents);
	const food = own.reduce((a, b) => a + b, 0);
	const tip = cents(((food / 100) * tipPercent) / 100);
	const extra = cents(extraCharges) + tip;
	const exact = own.map((c) => (food > 0 ? (extra * c) / food : 0));
	const floors = exact.map(Math.floor);
	let left = food > 0 ? extra - floors.reduce((a, b) => a + b, 0) : 0;
	// Left-over cents go to the largest remainders first.
	const order = exact.map((v, i) => [v - floors[i], i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
	for (const [, i] of order) {
		if (left <= 0) break;
		floors[i] += 1;
		left -= 1;
	}
	return {
		food: food / 100,
		tip: tip / 100,
		total: (food + (food > 0 ? extra : 0)) / 100,
		shares: own.map((c, i) => ({ own: c / 100, extras: floors[i] / 100, pays: (c + floors[i]) / 100 })),
	};
}

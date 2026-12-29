// Break-even point for one product, with an optional profit target.

export interface BreakEvenResult {
	/** What each sale leaves towards fixed costs. */
	contribution: number;
	contributionPercent: number;
	/** Before rounding up to a whole unit. */
	exactUnits: number;
	units: number;
	revenue: number;
	profitAtUnits: number;
	targetUnits: number | null;
	targetRevenue: number | null;
}

/** Whole units needed. The small allowance stops 200.00000000001 becoming 201. */
function wholeUnits(units: number): number {
	return Math.ceil(units - 1e-9);
}

/** Null when the price does not cover the variable cost, so no volume breaks even. */
export function breakEven(fixedCosts: number, variableCost: number, price: number, targetProfit = 0): BreakEvenResult | null {
	const contribution = price - variableCost;
	if (contribution <= 0) return null;
	const exactUnits = fixedCosts / contribution;
	const units = wholeUnits(exactUnits);
	const targetUnits = targetProfit > 0 ? wholeUnits((fixedCosts + targetProfit) / contribution) : null;
	return {
		contribution,
		contributionPercent: (contribution / price) * 100,
		exactUnits,
		units,
		revenue: units * price,
		profitAtUnits: units * contribution - fixedCosts,
		targetUnits,
		targetRevenue: targetUnits === null ? null : targetUnits * price,
	};
}

export function profitAt(units: number, fixedCosts: number, variableCost: number, price: number): number {
	return units * (price - variableCost) - fixedCosts;
}

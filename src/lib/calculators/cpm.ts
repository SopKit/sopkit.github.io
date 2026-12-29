export const cpmFrom = (cost: number, impressions: number) => (cost / impressions) * 1000;
export const costFrom = (cpm: number, impressions: number) => (cpm * impressions) / 1000;
export const impressionsFrom = (cost: number, cpm: number) => (cost / cpm) * 1000;

export interface ClickStats {
	ctrPercent: number;
	cpc: number | null;
}

/** Click-through rate and cost per click for the same campaign. */
export function clickStats(cost: number, impressions: number, clicks: number): ClickStats {
	return { ctrPercent: (clicks / impressions) * 100, cpc: clicks > 0 ? cost / clicks : null };
}

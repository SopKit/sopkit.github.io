export interface WeightedItem {
	weight: number;
	/** Percentage, or null when nothing is graded yet. */
	score: number | null;
}

export interface WeightedGrade {
	/** Average of graded work: sum of weight x score over the graded weight. Null when nothing is graded. */
	grade: number | null;
	gradedWeight: number;
	totalWeight: number;
	/** Course grade if every ungraded item scored 0. */
	lowest: number;
	/** Course grade if every ungraded item scored 100. */
	highest: number;
	/** Weight x score over 100 instead of over the total: how extra credit is usually counted. */
	outOf100: number;
}

/** Weights are relative: 20/30/50 and 2/3/5 give the same grade. */
export function weightedGrade(items: readonly WeightedItem[]): WeightedGrade | null {
	const totalWeight = items.reduce((sum, i) => sum + i.weight, 0);
	if (items.length === 0 || !(totalWeight > 0)) return null;
	let gradedWeight = 0;
	let points = 0;
	for (const item of items) {
		if (item.score === null) continue;
		gradedWeight += item.weight;
		points += item.weight * item.score;
	}
	const open = (totalWeight - gradedWeight) * 100;
	return {
		grade: gradedWeight > 0 ? points / gradedWeight : null,
		gradedWeight,
		totalWeight,
		lowest: points / totalWeight,
		highest: (points + open) / totalWeight,
		outOf100: points / 100,
	};
}

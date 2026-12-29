export interface Ingredient {
	packPrice: number;
	packSize: number;
	used: number;
}

/** Cost of the amount used, at the price paid for the whole pack. */
export const ingredientCost = (i: Ingredient) => (i.packPrice / i.packSize) * i.used;

export interface DishResult {
	perPortion: number;
	foodCostPercent: number;
	profit: number;
}

export function dishCost(total: number, portions: number, menuPrice: number): DishResult {
	const perPortion = total / portions;
	return { perPortion, foodCostPercent: (perPortion / menuPrice) * 100, profit: menuPrice - perPortion };
}

/** Menu price at which the food is `targetPercent` of the price. */
export const priceForTarget = (perPortion: number, targetPercent: number) => perPortion / (targetPercent / 100);

/** Food used in a period from stock counts, as a percent of food sales. */
export function periodFoodCost(opening: number, purchases: number, closing: number, sales: number) {
	const used = opening + purchases - closing;
	return { used, percent: (used / sales) * 100 };
}

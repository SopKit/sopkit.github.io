// Published daily water figures for healthy adults, in litres.
// National Academies (US and Canada), 2004: 3.7 men, 2.7 women from food and drink, about 80% of it from drinks.
// EFSA (European Union), 2010: 2.5 men, 2.0 women from food and drink.
// ICMR-NIN, Dietary Guidelines for Indians, 2011: about 8 glasses (2 litres) of water to drink.
// NICE CG174: 25 to 30 ml/kg a day for hospital patients who get all their water by drip.

import type { Sex } from "./body-metrics";

export const DRINK_SHARE = 0.8;
export const ML_PER_US_FL_OZ = 29.5735295625;

export interface WaterGuide {
	name: string;
	/** Litres from food and drink. Null when the source only speaks of water to drink. */
	total: number | null;
	drinks: number;
}

export function waterGuides(sex: Sex): WaterGuide[] {
	const us = sex === "male" ? 3.7 : 2.7;
	const eu = sex === "male" ? 2.5 : 2;
	return [
		{ name: "US National Academies", total: us, drinks: us * DRINK_SHARE },
		{ name: "EFSA, European Union", total: eu, drinks: eu * DRINK_SHARE },
		{ name: "ICMR-NIN, India", total: null, drinks: 2 },
	];
}

/** Litres a day at 25 and 30 ml per kg. */
export function waterByWeight(kg: number): { low: number; high: number } {
	return { low: (kg * 25) / 1000, high: (kg * 30) / 1000 };
}

/**
 * Sweat lost in one session: every kilogram gone is about a litre, plus what was drunk meanwhile.
 * Negative when the person drank more than they lost.
 */
export function sweatLoss(kgBefore: number, kgAfter: number, litresDrunk: number): number {
	return kgBefore - kgAfter + litresDrunk;
}

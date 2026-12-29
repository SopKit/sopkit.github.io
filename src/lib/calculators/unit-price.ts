export type Measure = "weight" | "volume" | "count" | "length";

export interface PackUnit {
	id: string;
	label: string;
	measure: Measure;
	/** Grams, millilitres, pieces or metres in one unit. */
	size: number;
}

export const PACK_UNITS: PackUnit[] = [
	{ id: "g", label: "g", measure: "weight", size: 1 },
	{ id: "kg", label: "kg", measure: "weight", size: 1000 },
	{ id: "oz", label: "oz (weight)", measure: "weight", size: 28.349523125 },
	{ id: "lb", label: "lb", measure: "weight", size: 453.59237 },
	{ id: "ml", label: "ml", measure: "volume", size: 1 },
	{ id: "l", label: "litre", measure: "volume", size: 1000 },
	{ id: "floz", label: "fl oz (US)", measure: "volume", size: 29.5735295625 },
	{ id: "pt", label: "pint (US)", measure: "volume", size: 473.176473 },
	{ id: "qt", label: "quart (US)", measure: "volume", size: 946.352946 },
	{ id: "gal", label: "gallon (US)", measure: "volume", size: 3785.411784 },
	{ id: "each", label: "pieces", measure: "count", size: 1 },
	{ id: "m", label: "metres", measure: "length", size: 1 },
	{ id: "ft", label: "feet", measure: "length", size: 0.3048 },
];

export const unitById = (id: string) => PACK_UNITS.find((u) => u.id === id) ?? PACK_UNITS[0];

/** Bases a price can be shown per, smallest useful one first. */
export const PRICE_BASES: Record<Measure, { label: string; size: number }[]> = {
	weight: [
		{ label: "100 g", size: 100 },
		{ label: "kg", size: 1000 },
		{ label: "oz", size: 28.349523125 },
		{ label: "lb", size: 453.59237 },
	],
	volume: [
		{ label: "100 ml", size: 100 },
		{ label: "litre", size: 1000 },
		{ label: "fl oz", size: 29.5735295625 },
		{ label: "gallon", size: 3785.411784 },
	],
	count: [{ label: "piece", size: 1 }],
	length: [
		{ label: "metre", size: 1 },
		{ label: "foot", size: 0.3048 },
	],
};

export interface Pack {
	price: number;
	/** Packs inside the pack, for example 6 bottles. */
	count: number;
	size: number;
	unit: string;
}

/** Price of one base unit: a gram, a millilitre, a piece or a metre. */
export function pricePerBase(pack: Pack): number {
	return pack.price / (pack.count * pack.size * unitById(pack.unit).size);
}

export interface RankedPack {
	index: number;
	perBase: number;
	/** How much more this costs than the best one for the same amount. */
	extraPercent: number;
}

/** Cheapest first. Packs must share one measure. */
export function rankPacks(packs: { index: number; pack: Pack }[]): RankedPack[] {
	const priced = packs.map(({ index, pack }) => ({ index, perBase: pricePerBase(pack) })).sort((a, b) => a.perBase - b.perBase || a.index - b.index);
	const best = priced[0]?.perBase ?? 0;
	return priced.map((p) => ({ ...p, extraPercent: best > 0 ? (p.perBase / best - 1) * 100 : 0 }));
}

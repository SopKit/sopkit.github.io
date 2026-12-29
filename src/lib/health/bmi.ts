// Adult BMI bands. WHO: 18.5, 25 and 30 (WHO fact sheet "Obesity and overweight").
// India: 23 to 24.9 overweight, 25 and above obese (Government of India, PIB, March 2025).

export interface BmiBand {
	name: string;
	/** Lowest BMI of the band, to one decimal. */
	from: number;
	/** As printed in tables: "18.5 to 24.9". */
	range: string;
}

export type BmiScale = "who" | "india";

export const BMI_BANDS: Record<BmiScale, readonly BmiBand[]> = {
	who: [
		{ name: "Underweight", from: 0, range: "Below 18.5" },
		{ name: "Normal", from: 18.5, range: "18.5 to 24.9" },
		{ name: "Overweight", from: 25, range: "25.0 to 29.9" },
		{ name: "Obesity", from: 30, range: "30.0 and above" },
	],
	india: [
		{ name: "Underweight", from: 0, range: "Below 18.5" },
		{ name: "Normal", from: 18.5, range: "18.5 to 22.9" },
		{ name: "Overweight", from: 23, range: "23.0 to 24.9" },
		{ name: "Obesity", from: 25, range: "25.0 and above" },
	],
};

/** Weight in kg over height in metres squared, rounded to the one decimal the bands are written in. */
export function roundedBmi(kg: number, cm: number): number {
	const metres = cm / 100;
	return Math.round((kg / (metres * metres)) * 10 + 1e-9) / 10;
}

/** Index of the band a rounded BMI falls into, so the label always agrees with the number shown. */
export function bandIndex(rounded: number, scale: BmiScale): number {
	const bands = BMI_BANDS[scale];
	let index = 0;
	for (let i = 0; i < bands.length; i++) if (rounded >= bands[i].from) index = i;
	return index;
}

/** Lowest and highest weight whose rounded BMI is in the normal band. */
export function normalWeightRange(cm: number, scale: BmiScale): { low: number; high: number } {
	const square = (cm / 100) ** 2;
	return { low: 18.5 * square, high: (scale === "who" ? 24.9 : 22.9) * square };
}

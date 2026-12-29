/**
 * Published equations behind the BMR, TDEE, calorie, macro, protein, body fat and
 * ideal weight calculators. Weights in kg, heights in cm, energy in kcal a day.
 */

export type Sex = "male" | "female";
export type UnitSystem = "metric" | "us";

export const KG_PER_LB = 0.45359237;
export const CM_PER_IN = 2.54;

export const LIMITS = {
	age: { min: 18, max: 100 },
	weightKg: { min: 30, max: 300 },
	heightCm: { min: 120, max: 230 },
} as const;

export function lbToKg(lb: number): number {
	return lb * KG_PER_LB;
}

export function kgToLb(kg: number): number {
	return kg / KG_PER_LB;
}

export function feetInchesToCm(feet: number, inches: number): number {
	return (feet * 12 + inches) * CM_PER_IN;
}

/** Whole feet and the rest in inches, rounded to a tenth without ever printing 5 ft 12 in. */
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
	const total = Math.round((cm / CM_PER_IN) * 10) / 10;
	const feet = Math.floor(total / 12);
	return { feet, inches: Math.round((total - feet * 12) * 10) / 10 };
}

/** Mifflin, St Jeor and others, 1990: built on 498 healthy adults aged 19 to 78. */
export function mifflinStJeor(sex: Sex, kg: number, cm: number, age: number): number {
	return 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);
}

/** Harris-Benedict coefficients as recalculated by Roza and Shizgal, 1984. */
export function harrisBenedictRevised(sex: Sex, kg: number, cm: number, age: number): number {
	return sex === "male" ? 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * age : 447.593 + 9.247 * kg + 3.098 * cm - 4.33 * age;
}

export interface ActivityLevel {
	factor: number;
	name: string;
	detail: string;
}

/** The multipliers used by most TDEE calculators. A convention, not a measurement. */
export const ACTIVITY_LEVELS: readonly ActivityLevel[] = [
	{ factor: 1.2, name: "Sedentary", detail: "desk job, little or no exercise" },
	{ factor: 1.375, name: "Lightly active", detail: "light exercise 1 to 3 days a week" },
	{ factor: 1.55, name: "Moderately active", detail: "moderate exercise 3 to 5 days a week" },
	{ factor: 1.725, name: "Very active", detail: "hard exercise 6 to 7 days a week" },
	{ factor: 1.9, name: "Extra active", detail: "physical job plus hard training" },
];

/**
 * Intakes below these are widely advised only with medical supervision
 * (Harvard Health; the 2013 AHA/ACC/TOS guideline starts its ranges here).
 */
export const MIN_KCAL: Record<Sex, number> = { female: 1200, male: 1500 };

export function bmi(kg: number, cm: number): number {
	return kg / (cm / 100) ** 2;
}

/** Weight at which a height has the given BMI. */
export function weightAtBmi(target: number, cm: number): number {
	return target * (cm / 100) ** 2;
}

export type BmiCategory = "Underweight" | "Healthy weight" | "Overweight" | "Obesity";

/** WHO and CDC adult cut-offs: 18.5, 25 and 30. */
export function bmiCategory(value: number): BmiCategory {
	if (value < 18.5) return "Underweight";
	if (value < 25) return "Healthy weight";
	if (value < 30) return "Overweight";
	return "Obesity";
}

export interface IdealWeightFormula {
	name: string;
	year: number;
	male: { base: number; perInch: number };
	female: { base: number; perInch: number };
}

/** Each is a base weight at 5 ft plus kilograms for every inch above it. */
export const IDEAL_WEIGHT_FORMULAS: readonly IdealWeightFormula[] = [
	{ name: "Devine", year: 1974, male: { base: 50, perInch: 2.3 }, female: { base: 45.5, perInch: 2.3 } },
	{ name: "Robinson", year: 1983, male: { base: 52, perInch: 1.9 }, female: { base: 49, perInch: 1.7 } },
	{ name: "Miller", year: 1983, male: { base: 56.2, perInch: 1.41 }, female: { base: 53.1, perInch: 1.36 } },
	{ name: "Hamwi", year: 1964, male: { base: 48, perInch: 2.7 }, female: { base: 45.5, perInch: 2.2 } },
];

/** Null below 5 ft (152.4 cm), where the formulas say nothing. */
export function idealWeight(formula: IdealWeightFormula, sex: Sex, cm: number): number | null {
	const inches = cm / CM_PER_IN - 60;
	if (inches < -1e-9) return null;
	return formula[sex].base + formula[sex].perInch * Math.max(0, inches);
}

export interface NavyMeasurements {
	sex: Sex;
	heightCm: number;
	neckCm: number;
	/** Men: at the navel. Women: at the narrowest point. */
	waistCm: number;
	/** Women only. */
	hipCm: number;
}

/**
 * US Navy circumference method (Hodgdon and Beckett, 1984) in the form printed in
 * DoD Instruction 1308.3 (2002), which works in inches. Null when the logarithm has no value.
 */
export function navyBodyFat(m: NavyMeasurements): number | null {
	const inch = (cm: number) => cm / CM_PER_IN;
	const girth = inch(m.waistCm) - inch(m.neckCm) + (m.sex === "female" ? inch(m.hipCm) : 0);
	if (!(girth > 0) || !(m.heightCm > 0)) return null;
	const h = Math.log10(inch(m.heightCm));
	return m.sex === "male" ? 86.01 * Math.log10(girth) - 70.041 * h + 36.76 : 163.205 * Math.log10(girth) - 97.684 * h - 78.387;
}

export interface FatBand {
	name: string;
	/** Lowest whole percentage of the band. */
	from: number;
	label: string;
}

/** American Council on Exercise chart. */
export const ACE_BANDS: Record<Sex, readonly FatBand[]> = {
	male: [
		{ name: "Essential fat", from: 2, label: "2 to 5%" },
		{ name: "Athletes", from: 6, label: "6 to 13%" },
		{ name: "Fitness", from: 14, label: "14 to 17%" },
		{ name: "Average", from: 18, label: "18 to 24%" },
		{ name: "Obese", from: 25, label: "25% and over" },
	],
	female: [
		{ name: "Essential fat", from: 10, label: "10 to 13%" },
		{ name: "Athletes", from: 14, label: "14 to 20%" },
		{ name: "Fitness", from: 21, label: "21 to 24%" },
		{ name: "Average", from: 25, label: "25 to 31%" },
		{ name: "Obese", from: 32, label: "32% and over" },
	],
};

/** Null when the figure is below essential fat, which a tape measurement cannot mean. */
export function aceBand(sex: Sex, percent: number): FatBand | null {
	let found: FatBand | null = null;
	for (const band of ACE_BANDS[sex]) if (percent >= band.from) found = band;
	return found;
}

/** Message for an adult measurement that cannot be right, or null. */
export function checkRange(value: number, range: { min: number; max: number }, empty: string, outside: string): string | null {
	if (!Number.isFinite(value) || value === 0) return empty;
	return value < range.min || value > range.max ? outside : null;
}

export interface CaloriePlan {
	target: number;
	/** Deficit left after the floor is applied. */
	deficit: number;
	/** The plan asked for less than the minimum, so the minimum is shown instead. */
	raisedToFloor: boolean;
	/** Maintenance is already at or under the minimum: no deficit fits. */
	noRoom: boolean;
}

/** Maintenance minus the wanted deficit, never under the minimum for that sex. */
export function planDeficit(sex: Sex, maintenance: number, wanted: number): CaloriePlan {
	const floor = MIN_KCAL[sex];
	if (maintenance <= floor) return { target: Math.round(maintenance), deficit: 0, raisedToFloor: false, noRoom: true };
	const raw = maintenance - wanted;
	const target = Math.max(floor, raw);
	return { target: Math.round(target), deficit: Math.round(maintenance - target), raisedToFloor: raw < floor, noRoom: false };
}

export interface MacroSplit {
	protein: number;
	carbs: number;
	fat: number;
}

/** Grams from percentages, at 4 kcal a gram for protein and carbohydrate and 9 for fat. */
export function macroGrams(kcal: number, split: MacroSplit): MacroSplit {
	return {
		protein: (kcal * split.protein) / 100 / 4,
		carbs: (kcal * split.carbs) / 100 / 4,
		fat: (kcal * split.fat) / 100 / 9,
	};
}

/** National Academies ranges for adults, percent of energy. */
export const AMDR = {
	protein: { min: 10, max: 35 },
	carbs: { min: 45, max: 65 },
	fat: { min: 20, max: 35 },
} as const;

export interface ProteinGuide {
	id: string;
	name: string;
	low: number;
	high: number;
	source: string;
}

/** Grams per kilogram of body weight a day, each from the named body. */
export const PROTEIN_GUIDES: readonly ProteinGuide[] = [
	{ id: "minimum", name: "Minimum for a healthy adult", low: 0.8, high: 0.83, source: "US RDA 0.8; India, ICMR-NIN 2020, 0.83" },
	{ id: "older", name: "Healthy and over 65", low: 1, high: 1.2, source: "ESPEN expert group, 2014: at least 1.0 to 1.2" },
	{ id: "active", name: "Active, or eating to the US guidelines", low: 1.2, high: 1.6, source: "Dietary Guidelines for Americans 2025-2030" },
	{ id: "training", name: "Training most days", low: 1.4, high: 2, source: "International Society of Sports Nutrition, 2017" },
	{ id: "muscle", name: "Lifting to build muscle", low: 1.6, high: 2.2, source: "Morton and others, 2018, 49 trials: gains level off near 1.6" },
];

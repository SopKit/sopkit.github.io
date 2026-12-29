// CGPA to percentage and back. Every rule is a straight line: percentage = factor x CGPA + constant.

export interface PercentRule {
	id: string;
	label: string;
	factor: number;
	constant: number;
	/** The rule as printed by the body that uses it. */
	formula: string;
	/** Who uses it, from that body's own document. */
	usedBy: string;
}

export const PERCENT_RULES: readonly PercentRule[] = [
	{
		id: "x9.5",
		label: "CGPA × 9.5",
		factor: 9.5,
		constant: 0,
		formula: "CGPA × 9.5",
		usedBy: "CBSE Class 10 grade sheets up to the 2017 exam, NIT Delhi",
	},
	{ id: "x10", label: "CGPA × 10", factor: 10, constant: 0, formula: "CGPA × 10", usedBy: "Used where the rules say so; common on 10-point scales" },
	{
		id: "minus0.75",
		label: "(CGPA − 0.75) × 10",
		factor: 10,
		constant: -7.5,
		formula: "(CGPA − 0.75) × 10",
		usedBy: "VTU, for its 2015, 2017 and 2018 schemes only",
	},
];

/** Percentage for a CGPA. Not clamped: the caller explains a value outside 0 to 100. */
export function toPercent(cgpa: number, factor: number, constant: number): number {
	return cgpa * factor + constant;
}

export function toCgpa(percent: number, factor: number, constant: number): number {
	return (percent - constant) / factor;
}

/** Two decimals without trailing zeros; 8.85 x 9.5 = 84.075 shows as 84.08. */
export function twoDecimals(value: number): string {
	return String(Math.round(value * 100 + 1e-7) / 100 + 0);
}

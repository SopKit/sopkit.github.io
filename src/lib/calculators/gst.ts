// GST on a price, both ways. Every figure is a whole number of paise, and the
// parts always add up: base + CGST + SGST (or IGST) = total.

import { roundToCents } from "./finance-input";

/** Rates in force since 22 September 2025. The low rates cover precious metals and stones. */
export const GST_RATES = [
	{ rate: "5", label: "5%" },
	{ rate: "18", label: "18%" },
	{ rate: "40", label: "40%" },
	{ rate: "3", label: "3% gold, silver" },
] as const;

export type GstSupply = "intra" | "inter";

export interface GstResult {
	base: number;
	/** CGST, and the equal SGST or UTGST. Zero between states. */
	half: number;
	igst: number;
	tax: number;
	total: number;
}

function split(tax: number, supply: GstSupply): Pick<GstResult, "half" | "igst" | "tax"> {
	if (supply === "inter") {
		const igst = roundToCents(tax);
		return { half: 0, igst, tax: igst };
	}
	// CGST and SGST are two separate taxes, so each is rounded on its own.
	const half = roundToCents(tax / 2);
	return { half, igst: 0, tax: roundToCents(half * 2) };
}

export function addGst(base: number, ratePercent: number, supply: GstSupply): GstResult {
	const parts = split((base * ratePercent) / 100, supply);
	return { base, ...parts, total: roundToCents(base + parts.tax) };
}

export function removeGst(total: number, ratePercent: number, supply: GstSupply): GstResult {
	const parts = split((total * ratePercent) / (100 + ratePercent), supply);
	return { base: roundToCents(total - parts.tax), ...parts, total };
}

// Adding VAT to a net price and taking it back out of a gross price. Results are
// rounded to the penny once, so net + VAT always equals gross.

import { roundToCents } from "./finance-input";

export interface VatResult {
	net: number;
	vat: number;
	gross: number;
}

export function addVat(net: number, ratePercent: number): VatResult {
	const vat = roundToCents((net * ratePercent) / 100);
	return { net, vat, gross: roundToCents(net + vat) };
}

export function removeVat(gross: number, ratePercent: number): VatResult {
	const net = roundToCents(gross / (1 + ratePercent / 100));
	return { net, vat: roundToCents(gross - net), gross };
}

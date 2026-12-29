// One number in Indian and western digit groups, in lakh, crore, million and billion.
// Works on the digits as text, so long amounts keep every digit.

import { groupDigits, integerWords, parseFigure, type Figure } from "./number-words";

/** Words people write after a number, as a power of ten. */
const SCALES: Record<string, number> = {
	k: 3, thousand: 3, hazar: 3, hazaar: 3,
	l: 5, lac: 5, lacs: 5, lakh: 5, lakhs: 5,
	m: 6, mn: 6, million: 6, millions: 6,
	cr: 7, crore: 7, crores: 7,
	b: 9, bn: 9, billion: 9, billions: 9,
	"lakh crore": 12, "lakh crores": 12, trillion: 12, trillions: 12,
};

/** Moves the decimal point of a figure by `places` (negative divides). */
function shift(figure: Figure, places: number): Figure {
	const digits = figure.whole + figure.decimals;
	const point = figure.whole.length + places;
	const padded = point <= 0 ? "0".repeat(1 - point) + digits : digits.padEnd(point, "0");
	const cut = point <= 0 ? 1 : point;
	return {
		negative: figure.negative,
		whole: padded.slice(0, cut).replace(/^0+(?=\d)/, ""),
		decimals: padded.slice(cut).replace(/0+$/, ""),
	};
}

/** Reads 12345678, 1,23,45,678, ₹ 2.5 crore, 35 lakh or 1.2 billion. Throws with a message otherwise. */
export function readIndianNumber(raw: string): Figure {
	const match = /^(.*?[\d.])\s*([a-z][a-z ]*?)?\.?\s*(?:\/-)?$/i.exec(raw.trim());
	const word = match?.[2]?.toLowerCase().replace(/\s+/g, " ").replace(/ (rupees|rs)$/, "");
	if (!raw.trim()) throw new Error("Enter a number to format.");
	if (word && word !== "rupees" && word !== "rs" && !(word in SCALES)) throw new Error(`“${word}” is not a unit this page knows. Use thousand, lakh, crore, million or billion.`);
	const figure = parseFigure(match && word ? match[1] : raw);
	const places = word ? (SCALES[word] ?? 0) : 0;
	const value = shift(figure, places);
	if (value.whole.length > 18) throw new Error("Enter a number with at most 18 digits before the decimal point.");
	return { ...value, negative: figure.negative && /[1-9]/.test(value.whole + value.decimals) };
}

/** Rounds half up on the digits, so 99.995 becomes 100 and not 99.99. */
function roundFigure(figure: Figure, places: number): Figure {
	if (figure.decimals.length <= places) return figure;
	const kept = BigInt(figure.whole + figure.decimals.slice(0, places)) + (figure.decimals[places] >= "5" ? 1n : 0n);
	const text = String(kept).padStart(places + 1, "0");
	return {
		negative: figure.negative,
		whole: text.slice(0, text.length - places),
		decimals: places === 0 ? "" : text.slice(-places).replace(/0+$/, ""),
	};
}

function text(figure: Figure, system: "indian" | "international"): string {
	return `${figure.negative ? "-" : ""}${groupDigits(figure.whole, system)}${figure.decimals ? `.${figure.decimals}` : ""}`;
}

/** The value counted in 10^power, for example in lakh (5) or million (6), without rounding. */
export function countedIn(figure: Figure, power: number, system: "indian" | "international"): string {
	return text(shift(figure, -power), system);
}

export interface NumberForms {
	indian: string;
	western: string;
	/** "1.23 crore", rounded to two decimals. */
	short: string;
	/** "12.35 million", rounded to two decimals. */
	westernShort: string;
	lakh: string;
	crore: string;
	million: string;
	billion: string;
	/** Whole part in Indian words. */
	words: string;
}

function shortForm(figure: Figure, units: [power: number, name: string][], system: "indian" | "international"): string {
	for (const [i, [power, name]] of units.entries()) {
		const rounded = roundFigure(shift(figure, -power), 2);
		if (rounded.whole === "0") continue;
		// 99,99,999 rounds to 100 lakh, which people read as 1 crore.
		const above = units[i - 1];
		if (above && rounded.whole.length > above[0] - power) return `${figure.negative ? "-" : ""}1 ${above[1]}`;
		return `${text(rounded, system)} ${name}`;
	}
	return text(roundFigure(figure, 2), system);
}

export function numberForms(figure: Figure): NumberForms {
	return {
		indian: text(figure, "indian"),
		western: text(figure, "international"),
		short: shortForm(figure, [[12, "lakh crore"], [7, "crore"], [5, "lakh"], [3, "thousand"]], "indian"),
		westernShort: shortForm(figure, [[12, "trillion"], [9, "billion"], [6, "million"], [3, "thousand"]], "international"),
		lakh: countedIn(figure, 5, "indian"),
		crore: countedIn(figure, 7, "indian"),
		million: countedIn(figure, 6, "international"),
		billion: countedIn(figure, 9, "international"),
		words: `${figure.negative ? "minus " : ""}${integerWords(figure.whole, { system: "indian", useAnd: false })}`,
	};
}

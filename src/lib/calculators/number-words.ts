/** Numbers and money amounts written out in English, from text so long inputs keep every digit. */

const SMALL = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const SHORT_SCALE = ["", "thousand", "million", "billion", "trillion", "quadrillion", "quintillion", "sextillion", "septillion", "octillion", "nonillion", "decillion"];
const MAX_DIGITS = SHORT_SCALE.length * 3;

export type NumberSystem = "international" | "indian";
export interface WordOptions {
	system: NumberSystem;
	/** British style: one hundred and five. */
	useAnd: boolean;
}

function underHundred(n: number): string {
	if (n < 20) return SMALL[n];
	return TENS[Math.floor(n / 10)] + (n % 10 ? `-${SMALL[n % 10]}` : "");
}

function underThousand(n: number, useAnd: boolean): string {
	const hundreds = Math.floor(n / 100);
	const rest = n % 100;
	return [hundreds ? `${SMALL[hundreds]} hundred` : "", rest ? underHundred(rest) : ""].filter(Boolean).join(useAnd ? " and " : " ");
}

/** Joins the big groups to the last one, adding "and" before a small remainder (one thousand and five). */
function join(groups: string[], tail: number, useAnd: boolean): string {
	if (tail) {
		const words = underThousand(tail, useAnd);
		groups.push(groups.length && useAnd && tail < 100 ? `and ${words}` : words);
	}
	return groups.join(" ");
}

function international(digits: string, useAnd: boolean): string {
	const groups: string[] = [];
	const first = digits.length % 3 || 3;
	for (let start = 0, end = first; start < digits.length - 3; start = end, end += 3) {
		const block = Number(digits.slice(start, end));
		if (block) groups.push(`${underThousand(block, useAnd)} ${SHORT_SCALE[(digits.length - end) / 3]}`);
	}
	return join(groups, Number(digits.slice(-3)), useAnd);
}

function indian(digits: string, useAnd: boolean): string {
	const groups: string[] = [];
	// Above one crore the count of crores is itself read in lakh and crore: one lakh crore.
	const crores = digits.slice(0, -7).replace(/^0+/, "");
	if (crores) groups.push(`${indian(crores, useAnd)} crore`);
	const rest = Number(digits.slice(-7));
	const lakhs = Math.floor(rest / 100000);
	const thousands = Math.floor((rest % 100000) / 1000);
	if (lakhs) groups.push(`${underHundred(lakhs)} lakh`);
	if (thousands) groups.push(`${underHundred(thousands)} thousand`);
	return join(groups, rest % 1000, useAnd);
}

export function integerWords(digits: string, { system, useAnd }: WordOptions): string {
	const value = digits.replace(/^0+(?=\d)/, "");
	if (value === "0") return "zero";
	return system === "indian" ? indian(value, useAnd) : international(value, useAnd);
}

export interface Figure {
	negative: boolean;
	whole: string;
	decimals: string;
}

export function parseFigure(raw: string): Figure {
	const text = raw.trim().replace(/[−–]/g, "-").replace(/^(-?)\s*(?:rs\.?|inr|usd|[₹$€£¥])\s*/i, "$1").replace(/[,\s_]/g, "").replace(/\/-$/, "");
	if (!text) throw new Error("Enter a number to see it in words.");
	const match = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(text);
	if (!match || !(match[2] || match[3])) throw new Error("Enter digits only, with an optional minus sign, commas and one decimal point.");
	const whole = (match[2] || "0").replace(/^0+(?=\d)/, "");
	const decimals = match[3] ?? "";
	if (whole.length > MAX_DIGITS) throw new Error(`Numbers up to ${MAX_DIGITS} digits before the decimal point can be written out.`);
	if (decimals.length > 30) throw new Error("Enter up to 30 decimal places.");
	return { negative: match[1] === "-" && /[1-9]/.test(whole + decimals), whole, decimals };
}

/** 1234567 becomes 1,234,567 or 12,34,567. */
export function groupDigits(whole: string, system: NumberSystem): string {
	if (system === "international" || whole.length <= 3) return whole.replace(/\B(?=(\d{3})+$)/g, ",");
	return `${whole.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ",")},${whole.slice(-3)}`;
}

export function numberWords(figure: Figure, options: WordOptions): string {
	const decimals = figure.decimals ? ` point ${Array.from(figure.decimals, (d) => SMALL[Number(d)]).join(" ")}` : "";
	return `${figure.negative ? "minus " : ""}${integerWords(figure.whole, options)}${decimals}`;
}

export interface Currency {
	code: string;
	label: string;
	one: string;
	many: string;
	/** Hundredth part, or null for a currency without one in use. */
	subOne: string | null;
	subMany: string | null;
	system: NumberSystem;
	/** Written before the amount, as on Indian cheques: Rupees ... Only. */
	unitFirst?: boolean;
	/** Cheques show the cents as 56/100. */
	fraction?: boolean;
}

export const CURRENCIES: Currency[] = [
	{ code: "INR", label: "Indian rupee (₹)", one: "rupee", many: "rupees", subOne: "paisa", subMany: "paise", system: "indian", unitFirst: true },
	{ code: "USD", label: "US dollar ($)", one: "dollar", many: "dollars", subOne: "cent", subMany: "cents", system: "international", fraction: true },
	{ code: "GBP", label: "Pound sterling (£)", one: "pound", many: "pounds", subOne: "penny", subMany: "pence", system: "international" },
	{ code: "EUR", label: "Euro (€)", one: "euro", many: "euros", subOne: "cent", subMany: "cents", system: "international" },
	{ code: "CAD", label: "Canadian dollar", one: "dollar", many: "dollars", subOne: "cent", subMany: "cents", system: "international", fraction: true },
	{ code: "AUD", label: "Australian dollar", one: "dollar", many: "dollars", subOne: "cent", subMany: "cents", system: "international" },
	{ code: "NZD", label: "New Zealand dollar", one: "dollar", many: "dollars", subOne: "cent", subMany: "cents", system: "international" },
	{ code: "SGD", label: "Singapore dollar", one: "dollar", many: "dollars", subOne: "cent", subMany: "cents", system: "international" },
	{ code: "AED", label: "UAE dirham", one: "dirham", many: "dirhams", subOne: "fils", subMany: "fils", system: "international" },
	{ code: "ZAR", label: "South African rand", one: "rand", many: "rand", subOne: "cent", subMany: "cents", system: "international" },
	{ code: "PKR", label: "Pakistani rupee", one: "rupee", many: "rupees", subOne: "paisa", subMany: "paise", system: "indian", unitFirst: true },
	{ code: "NPR", label: "Nepalese rupee", one: "rupee", many: "rupees", subOne: "paisa", subMany: "paise", system: "indian", unitFirst: true },
	{ code: "BDT", label: "Bangladeshi taka", one: "taka", many: "taka", subOne: "poisha", subMany: "poisha", system: "indian", unitFirst: true },
	{ code: "JPY", label: "Japanese yen (¥)", one: "yen", many: "yen", subOne: null, subMany: null, system: "international" },
];

export interface MoneyWords {
	/** "one thousand two hundred rupees and fifty paise" */
	plain: string;
	/** The line to copy onto a cheque or invoice. */
	cheque: string;
}

export function moneyWords(figure: Figure, currency: Currency, options: WordOptions): MoneyWords {
	const cents = figure.decimals.replace(/0+$/, "");
	if (currency.subOne === null && cents) throw new Error(`${currency.label} amounts have no decimal part in everyday use. Round to a whole number first.`);
	if (cents.length > 2) throw new Error("Money amounts have two decimal places at most. Round the figure first, so the words match what you pay.");
	const sub = Number(cents.padEnd(2, "0"));
	const main = integerWords(figure.whole, options);
	const sign = figure.negative ? "minus " : "";
	const unit = figure.whole === "1" ? currency.one : currency.many;
	const subWords = sub ? `${underHundred(sub)} ${sub === 1 ? currency.subOne : currency.subMany}` : "";
	const plain = figure.whole === "0" && sub ? `${sign}${subWords}` : `${sign}${main} ${unit}${subWords ? ` and ${subWords}` : ""}`;
	let cheque: string;
	if (currency.unitFirst) cheque = `${unit} ${sign}${main}${subWords ? ` and ${subWords}` : ""} only`;
	else if (currency.fraction) cheque = `${sign}${main} and ${String(sub).padStart(2, "0")}/100 ${currency.many}`;
	else cheque = `${plain} only`;
	return { plain, cheque };
}

export type LetterCase = "sentence" | "title" | "lower" | "upper";

export function applyCase(text: string, letterCase: LetterCase): string {
	if (letterCase === "upper") return text.toUpperCase();
	if (letterCase === "title") return text.replace(/[a-z]+/g, (word) => (word === "and" ? word : word[0].toUpperCase() + word.slice(1)));
	if (letterCase === "sentence") return text.charAt(0).toUpperCase() + text.slice(1);
	return text;
}

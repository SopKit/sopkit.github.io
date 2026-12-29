/** Finds English number words in text and writes them as digits. Whole numbers are exact at any size. */

const UNITS: Record<string, number> = {
	zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
	fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, ninty: 90 };
const SCALES: Record<string, bigint> = {
	thousand: 10n ** 3n, lakh: 10n ** 5n, lac: 10n ** 5n, million: 10n ** 6n, crore: 10n ** 7n, billion: 10n ** 9n, trillion: 10n ** 12n,
	quadrillion: 10n ** 15n, quintillion: 10n ** 18n, sextillion: 10n ** 21n, septillion: 10n ** 24n, octillion: 10n ** 27n, nonillion: 10n ** 30n, decillion: 10n ** 33n,
};
const ORDINALS: Record<string, string> = {
	first: "one", second: "two", third: "three", fourth: "four", fifth: "five", sixth: "six", seventh: "seven", eighth: "eight", ninth: "nine", tenth: "ten",
	eleventh: "eleven", twelfth: "twelve", thirteenth: "thirteen", fourteenth: "fourteen", fifteenth: "fifteen", sixteenth: "sixteen", seventeenth: "seventeen",
	eighteenth: "eighteen", nineteenth: "nineteen", twentieth: "twenty", thirtieth: "thirty", fortieth: "forty", fiftieth: "fifty", sixtieth: "sixty",
	seventieth: "seventy", eightieth: "eighty", ninetieth: "ninety", hundredth: "hundred", thousandth: "thousand", millionth: "million", billionth: "billion", lakhth: "lakh", croreth: "crore",
};

export type Grouping = "none" | "western" | "indian";

export interface NumberWordOptions {
	grouping?: Grouping;
	/** Writes "no one" and "one of them" with a 1 too. */
	loneOne?: boolean;
	/** Also "first" to 1st when it stands alone. "Twenty-first" is always converted. */
	ordinals?: boolean;
}

export interface NumberWordResult {
	text: string;
	found: { words: string; number: string }[];
}

interface Token {
	word: string;
	start: number;
	end: number;
	/** Only spaces or a hyphen stand between this word and the one before. */
	joined: boolean;
}

/** An exact decimal: digits / 10^places. */
interface Value {
	digits: bigint;
	places: number;
}

interface Parsed {
	next: number;
	value: Value;
	ordinal: boolean;
}

function tokens(text: string): Token[] {
	const list: Token[] = [];
	let last = 0;
	for (const match of text.matchAll(/\d+(?:,\d{2,3})*(?:\.\d+)?|\p{L}+/gu)) {
		list.push({ word: match[0].toLowerCase(), start: match.index, end: match.index + match[0].length, joined: list.length > 0 && /^(?:[ \t\u00a0]*[-\u2010\u2011]?[ \t\u00a0]*|[ \t]*\r?\n[ \t]*)$/.test(text.slice(last, match.index)) && !/\n/.test(text.slice(last, match.index)) });
		last = match.index + match[0].length;
	}
	return list;
}

function parse(list: Token[], from: number, ordinals: boolean): Parsed | null {
	let i = from;
	let ordinal = false;
	const at = (n: number) => (n < list.length && !ordinal && (n === from || list[n].joined) ? list[n].word : "");
	/** The base word; "twenty-first" ends a number. */
	const base = (n: number, alone = false) => {
		const word = at(n);
		return ORDINALS[word] && (alone || ordinals) ? ORDINALS[word] : ORDINALS[word] ? `?${ORDINALS[word]}` : word;
	};
	const take = () => {
		if (ORDINALS[list[i].word]) ordinal = true;
		i++;
	};

	/** 0 to 99. */
	const pair = (inside: boolean): number | null => {
		const word = base(i, inside);
		if (word in TENS) {
			const value = TENS[word];
			take();
			const unit = base(i, true);
			if (unit in UNITS && UNITS[unit] > 0 && UNITS[unit] < 10) {
				take();
				return value + UNITS[unit];
			}
			return value;
		}
		if (word in UNITS) {
			take();
			return UNITS[word];
		}
		return null;
	};

	/** Up to 9,999 as in "nineteen hundred", or the digits that were typed. */
	const group = (inside: boolean): Value | null => {
		if (/^\d/.test(at(i))) {
			const [whole, fraction = ""] = at(i).replace(/,/g, "").split(".");
			i++;
			return { digits: BigInt(whole + fraction), places: fraction.length };
		}
		let value: number | null;
		const next = base(i + 1, true);
		if (/^an?$/.test(at(i)) && (next === "hundred" || next in SCALES)) {
			i++;
			value = 1;
		} else value = pair(inside);
		if (value === null) return null;
		if (value > 0 && base(i, true) === "hundred") {
			take();
			value *= 100;
			const start = i;
			if (at(i) === "and") i++;
			const rest = pair(true);
			if (rest !== null && rest > 0) value += rest;
			else i = start;
		} else if (value >= 10 && value < 100) {
			// Years: nineteen eighty-four, twenty twenty-six, nineteen oh five.
			const start = i;
			const ended = ordinal;
			if (/^(?:oh|o)$/.test(at(i))) {
				i++;
				const unit = pair(true);
				if (unit !== null && unit > 0 && unit < 10) value = value * 100 + unit;
				else i = start;
			} else if (!at(i).startsWith("zero")) {
				const second = pair(true);
				if (second !== null && second >= 10) value = value * 100 + second;
				else {
					i = start;
					ordinal = ended;
				}
			}
		}
		return { digits: BigInt(value), places: 0 };
	};

	const scaled = ({ digits, places }: Value, scale: bigint): Value => {
		let result = digits * scale;
		let left = places;
		while (left > 0 && result % 10n === 0n) {
			result /= 10n;
			left--;
		}
		return { digits: result, places: left };
	};
	const add = (a: Value, b: Value): Value => {
		const places = Math.max(a.places, b.places);
		return { digits: a.digits * 10n ** BigInt(places - a.places) + b.digits * 10n ** BigInt(places - b.places), places };
	};

	let negative = false;
	if (/^(?:minus|negative)$/.test(at(i))) {
		negative = true;
		i++;
	}
	let total: Value = { digits: 0n, places: 0 };
	let limit: bigint | null = null;
	let any = false;
	for (;;) {
		const start = i;
		if (any && at(i) === "and") i++;
		let part = group(any || negative);
		if (!part && !any && at(i) === "point") part = { digits: 0n, places: 0 };
		if (!part) {
			i = start;
			break;
		}
		if (!ordinal && at(i) === "point") {
			const before = i++;
			let fraction = "";
			for (;;) {
				const word = at(i);
				if (/^(?:oh|o)$/.test(word)) fraction += "0";
				else if (word in UNITS && !/^\d/.test(word)) fraction += String(UNITS[word]);
				else if (word in TENS) {
					const value = pair(true);
					fraction += String(value);
					continue;
				} else if (/^\d+$/.test(word)) fraction += word;
				else break;
				i++;
			}
			if (fraction && part.places === 0) part = { digits: BigInt(`${part.digits}${fraction}`), places: fraction.length };
			else i = before;
		}
		let scale = 1n;
		while (!ordinal && base(i, true) in SCALES) {
			// "Two lakh crore" multiplies.
			scale *= SCALES[base(i, true)];
			take();
		}
		if (limit !== null && scale >= limit) {
			// "Five thousand two hundred crore": everything so far counts in crores.
			if (scale > limit) total = scaled(add(total, part), scale);
			else {
				i = start;
				ordinal = false;
				break;
			}
		} else total = add(total, scaled(part, scale));
		any = true;
		if (scale === 1n || ordinal) break;
		limit = scale;
	}
	if (!any) return null;
	return { next: i, value: { digits: negative ? -total.digits : total.digits, places: total.places }, ordinal };
}

export function groupDigits(whole: string, grouping: Grouping): string {
	if (grouping === "none") return whole;
	return grouping === "western" ? whole.replace(/\B(?=(\d{3})+$)/g, ",") : whole.replace(/\B(?=(\d{2})*\d{3}$)/g, ",");
}

function write({ digits, places }: Value, grouping: Grouping): string {
	const text = (digits < 0n ? -digits : digits).toString().padStart(places + 1, "0");
	const whole = groupDigits(places ? text.slice(0, -places) : text, grouping);
	return `${digits < 0n ? "-" : ""}${whole}${places ? `.${text.slice(-places)}` : ""}`;
}

function suffix(number: bigint): string {
	const last = Number(number % 100n);
	if (last >= 11 && last <= 13) return "th";
	return ["th", "st", "nd", "rd"][last % 10] ?? "th";
}

export function wordsToDigits(text: string, { grouping = "none", loneOne = false, ordinals = false }: NumberWordOptions = {}): NumberWordResult {
	const list = tokens(text);
	const found: NumberWordResult["found"] = [];
	let output = "";
	let done = 0;
	for (let i = 0; i < list.length; ) {
		const parsed = parse(list, i, ordinals);
		if (!parsed) {
			i++;
			continue;
		}
		const words = text.slice(list[i].start, list[parsed.next - 1].end);
		const single = parsed.next === i + 1;
		const line = text.slice(text.lastIndexOf("\n", list[i].start - 1) + 1, text.indexOf("\n", list[i].end) < 0 ? text.length : text.indexOf("\n", list[i].end));
		// "One" is often no number, as in "no one", unless it is all the line says.
		const skip = single && (/^\d/.test(words) || (words.toLowerCase() === "one" && !loneOne && line.trim().toLowerCase() !== "one"));
		if (!skip) {
			const number = write(parsed.value, grouping) + (parsed.ordinal ? suffix(parsed.value.digits < 0n ? -parsed.value.digits : parsed.value.digits) : "");
			output += text.slice(done, list[i].start) + number;
			done = list[parsed.next - 1].end;
			found.push({ words, number });
		}
		i = parsed.next;
	}
	return { text: output + text.slice(done), found };
}

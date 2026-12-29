import { formatNumber, parseNumber, type FormatOptions, type NumberText, type ParsedNumber } from "./number-text";
import { abs, add, cmp, dec, div, isZero, mul, rat, roundTo, truncate, type Rational } from "./rational";
import { UNIT_PRESETS, type PresetDef, type UnitDef, type UnitPreset } from "./unit-presets";

export interface ConvertedUnit {
	unit: UnitDef;
	/** Null when the unit has no value here, such as the period of 0 Hz. */
	result: NumberText | null;
}

export interface CompoundRow {
	label: string;
	text: string;
}

export type Conversion =
	| { ok: true; value: Rational; note?: string; rows: ConvertedUnit[]; compound: CompoundRow | null }
	| { ok: false; error: string };

const pad = (n: bigint) => n.toString().padStart(2, "0");

/** Minutes as m:ss, or h:mm:ss from an hour up, with tenths of a second when they matter. */
export function formatClock(minutes: Rational): NumberText {
	const exactSeconds = mul(minutes, rat(60));
	const tenths = roundTo(abs(exactSeconds), 1);
	const whole = truncate(tenths);
	const tenth = truncate(mul(add(tenths, rat(-whole)), rat(10)));
	const h = whole / 3600n;
	const m = (whole % 3600n) / 60n;
	const s = whole % 60n;
	const text = `${minutes.n < 0n ? "−" : ""}${h > 0n ? `${h}:${pad(m)}` : m}:${pad(s)}${tenth > 0n ? `.${tenth}` : ""}`;
	return { text, plain: text.replace("−", "-"), exact: cmp(tenths, abs(exactSeconds)) === 0 };
}

/** "5:30", "1:02:05" or decimal minutes, returned as minutes. */
export function parseClock(raw: string): ParsedNumber {
	const text = raw.normalize("NFKC").trim();
	const match = /^(?:(\d{1,3}):)?(\d{1,4}):([0-5]\d(?:\.\d{1,3})?)$/.exec(text);
	if (match) {
		if (match[1] && Number(match[2]) > 59) return { ok: false, error: "Minutes after the hours must be 0 to 59, as in 1:02:05." };
		const hours = rat(BigInt(match[1] ?? 0) * 60n);
		return { ok: true, value: add(add(hours, rat(BigInt(match[2]))), div(dec(match[3]), rat(60))) };
	}
	if (text.includes(":")) return { ok: false, error: "Type the time as minutes:seconds with two digits for the seconds, for example 5:30 or 5:05." };
	const parsed = parseNumber(text);
	if (!parsed.ok) return text ? { ok: false, error: "Type a pace as minutes:seconds, for example 5:30." } : parsed;
	return { ...parsed, note: `Read as ${formatNumber(parsed.value).text} minutes, which is ${formatClock(parsed.value).text}. Use a colon for minutes and seconds.` };
}

const FEET_INCHES = /^(\d+(?:\.\d+)?) ?(?:'|ft|feet|foot) ?(?:(\d+(?:\.\d+)?|\d+[ -]\d+\/\d+|\d+\/\d+) ?(?:"|''|in|inch|inches)?)?$/i;

/** 5'11", 5 ft 11 1/2 in: total inches, or null when the text is something else. */
export function parseFeetInches(raw: string): Rational | null {
	const text = raw
		.replace(/[\u2032\u2019\u2018]/g, "'")
		.replace(/[\u2033\u201c\u201d]/g, '"')
		.replace(/\s+/g, " ")
		.trim();
	const match = FEET_INCHES.exec(text);
	if (!match) return null;
	const inches = match[2] ? parseNumber(match[2]) : null;
	if (inches && !inches.ok) return null;
	return add(mul(dec(match[1]), rat(12)), inches?.ok ? inches.value : rat(0));
}

/** 30°15'50" or 30 15 50: decimal degrees, or null. */
export function parseDms(raw: string): Rational | null {
	const text = raw
		.replace(/[\u2032\u2019\u2018]/g, "'")
		.replace(/[\u2033\u201c\u201d]|''/g, '"')
		.replace(/\u2212/g, "-")
		.trim();
	const match = /^(-?)(\d+) ?(?:°|d|deg) ?(\d{1,2})(?:(?: ?'|m) ?(?:(\d{1,2}(?:\.\d+)?) ?(?:"|s)?)?)?$/i.exec(text);
	if (!match || Number(match[3]) > 59 || Number(match[4] ?? 0) >= 60) return null;
	const minutes = div(rat(BigInt(match[3])), rat(60));
	const seconds = match[4] ? div(dec(match[4]), rat(3600)) : rat(0);
	const total = add(add(rat(BigInt(match[2])), minutes), seconds);
	return match[1] ? { n: -total.n, d: total.d } : total;
}

const STONE_POUNDS =
	/^(?:(\d+(?:\.\d+)?) ?(?:st|stones?) ?)?(?:(\d+(?:\.\d+)?) ?(?:lbs?|pounds?)? ?)?(?:(\d+(?:\.\d+)?) ?(?:oz|ounces?)?)?$/i;

/** 7 lb 11 oz, 11 st 6 lb or 11 st 6: total ounces, or null when the text names no unit of its own. */
export function parseStonePounds(raw: string): Rational | null {
	const text = raw.replace(/\s+/g, " ").trim();
	const match = /st|lb|pound/i.test(text) ? STONE_POUNDS.exec(text) : null;
	if (!match || !(match[1] || match[2])) return null;
	const part = (value: string | undefined, ounces: number) => (value ? mul(dec(value), rat(ounces)) : rat(0));
	return add(add(part(match[1], 224), part(match[2], 16)), part(match[3], 1));
}

const OUNCES_IN: Record<string, number> = { oz: 1, lb: 16, st: 224 };

function parseFor(preset: UnitPreset, unit: UnitDef, raw: string): ParsedNumber {
	if (unit.style === "clock") return parseClock(raw);
	if (preset === "mass") {
		const ounces = parseStonePounds(raw);
		if (ounces) {
			if (OUNCES_IN[unit.id]) return { ok: true, value: div(ounces, rat(OUNCES_IN[unit.id])) };
			return { ok: false, error: "That looks like stone, pounds or ounces. Set From to Pound or Stone to convert it." };
		}
	}
	if (preset === "length") {
		const inches = parseFeetInches(raw);
		if (inches) {
			if (unit.id === "in") return { ok: true, value: inches };
			if (unit.id === "ft") return { ok: true, value: div(inches, rat(12)) };
			return { ok: false, error: "That looks like feet and inches. Set From to Foot to convert it." };
		}
	}
	if (preset === "angle") {
		const degrees = parseDms(raw);
		if (degrees) {
			if (unit.id === "deg") return { ok: true, value: degrees };
			return { ok: false, error: "That looks like degrees, minutes and seconds. Set From to Degree to convert it." };
		}
	}
	// "70 kg" pasted while From is Kilogram.
	const text = raw.trim();
	const number = text.slice(0, -unit.symbol.length);
	return parseNumber(text.endsWith(unit.symbol) && /\d\s*$/.test(number) ? number : raw);
}

/** Splits a rounded total into parts so 5 ft 12 in never appears. Null when one part says it all. */
function split(total: Rational, places: number, sizes: { size: number; symbol: string }[]): string | null {
	const smallest = sizes[sizes.length - 1];
	let rest = roundTo(abs(div(total, rat(smallest.size))), places);
	const parts: string[] = [];
	for (const { size, symbol } of sizes.slice(0, -1)) {
		const ratio = BigInt(size / smallest.size);
		const count = truncate(rest) / ratio;
		rest = add(rest, rat(-count * ratio));
		if (count > 0n) parts.push(`${formatNumber(rat(count)).text}${symbol}`);
	}
	if (!isZero(rest)) parts.push(`${formatNumber(rest).text}${smallest.symbol}`);
	if (parts.length < 2) return null;
	return `${total.n < 0n ? "−" : ""}${parts.join(" ")}`;
}

const TOO_BIG = rat(10n ** 12n);

const COMPOUND: Partial<Record<UnitPreset, { label: string; perBase: Rational; places: number; sizes: { size: number; symbol: string }[] }>> = {
	length: {
		label: "Feet and inches",
		perBase: div(rat(1), dec("0.0254")),
		places: 2,
		sizes: [{ size: 12, symbol: " ft" }, { size: 1, symbol: " in" }],
	},
	angle: {
		label: "Degrees, minutes, seconds",
		perBase: rat(3600),
		places: 2,
		sizes: [{ size: 3600, symbol: "°" }, { size: 60, symbol: "′" }, { size: 1, symbol: "″" }],
	},
	mass: {
		label: "Stone, pounds and ounces",
		perBase: div(rat(16), dec("0.45359237")),
		places: 2,
		sizes: [{ size: 224, symbol: " st" }, { size: 16, symbol: " lb" }, { size: 1, symbol: " oz" }],
	},
	time: {
		label: "Days, hours, minutes, seconds",
		perBase: rat(1),
		places: 3,
		sizes: [{ size: 86400, symbol: " d" }, { size: 3600, symbol: " h" }, { size: 60, symbol: " min" }, { size: 1, symbol: " s" }],
	},
};

function compoundFor(preset: UnitPreset, base: Rational): CompoundRow | null {
	const rule = COMPOUND[preset];
	if (!rule || cmp(abs(base), TOO_BIG) > 0) return null;
	const text = split(mul(base, rule.perBase), rule.places, rule.sizes);
	return text ? { label: rule.label, text } : null;
}

const ABSOLUTE_ZERO = dec("-273.15");

function outOfRange(preset: UnitPreset, base: Rational): string | null {
	if (preset === "temperature" && cmp(base, ABSOLUTE_ZERO) < 0) {
		return "That is below absolute zero (−273.15 °C, −459.67 °F, 0 K), which no temperature can be.";
	}
	if (preset === "pace" && base.n <= 0n) return "Enter a pace or speed above zero.";
	if (preset === "fuelEconomy" && base.n <= 0n) return "Enter a fuel economy figure above zero.";
	return null;
}

export function formatForUnit(unit: UnitDef, base: Rational, options?: FormatOptions): NumberText | null {
	const value = unit.fromBase(base);
	if (!value) return null;
	if (unit.style === "clock") return formatClock(value);
	return formatNumber(value, options);
}

export function convertAll(preset: UnitPreset, fromId: string, raw: string, options?: FormatOptions): Conversion {
	const def: PresetDef = UNIT_PRESETS[preset];
	const from = def.units.find((u) => u.id === fromId) ?? def.units[0];
	const parsed = parseFor(preset, from, raw);
	if (parsed.ok === false) return parsed;
	const base = from.toBase(parsed.value);
	if (!base) return { ok: false, error: preset === "pace" ? "Enter a pace or speed above zero." : `Enter a value other than 0 for ${from.label.toLowerCase()}.` };
	const problem = outOfRange(preset, base);
	if (problem) return { ok: false, error: problem };
	const rows = def.units.map((unit) => {
		const result = unit.id === from.id && unit.style !== "clock" ? formatNumber(parsed.value) : formatForUnit(unit, base, options);
		const approximate = unit.id !== from.id && (unit.approximate || from.approximate) && !isZero(base);
		return { unit, result: result && approximate ? { ...result, exact: false } : result };
	});
	return { ok: true, value: parsed.value, note: parsed.note, rows, compound: compoundFor(preset, base) };
}

export interface CommonRow {
	from: string;
	to: NumberText;
}

/** Everyday amounts of one unit in another, for the short table. Empty when the preset has no list. */
export function commonRows(preset: UnitPreset, fromId: string, toId: string, options?: FormatOptions): CommonRow[] {
	const { common, units } = UNIT_PRESETS[preset];
	const from = units.find((u) => u.id === fromId);
	const to = units.find((u) => u.id === toId);
	if (!common || !from || !to || from.id === to.id) return [];
	return (common[from.id] ?? common.any).flatMap((amount) => {
		const value = dec(amount);
		const base = from.toBase(value);
		const result = base && formatForUnit(to, base, options);
		if (!result) return [];
		const approximate = (from.approximate || to.approximate) && !isZero(value);
		return [{ from: formatNumber(value).text, to: approximate ? { ...result, exact: false } : result }];
	});
}

/** What one unit is worth in another, for the line under the result. Null for temperature and reciprocals. */
export function unitRate(from: UnitDef, to: UnitDef): NumberText | null {
	const one = from.toBase(rat(1));
	const two = from.toBase(rat(2));
	const a = one && to.fromBase(one);
	const b = two && to.fromBase(two);
	if (!a || !b || from.style || to.style || cmp(b, mul(a, rat(2))) !== 0) return null;
	const text = formatNumber(a);
	return from.approximate || to.approximate ? { ...text, exact: from.id === to.id } : text;
}

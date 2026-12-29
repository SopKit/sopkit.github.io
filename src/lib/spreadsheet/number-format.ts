/**
 * Turns a stored cell value into the text Excel shows for it, by reading the
 * cell's number format code (for example `#,##0.00;[Red](#,##0.00)`).
 */

/** What Excel takes from the computer's regional settings instead of from the file. */
export interface Region {
	id: string;
	label: string;
	decimal: string;
	group: string;
	/** Group digits as 12,34,567 instead of 1,234,567. */
	lakh: boolean;
	shortDate: string;
	currency: string;
}

export const REGIONS: Region[] = [
	{ id: "us", label: "United States: 12/31/2026, 1,234,567.89", decimal: ".", group: ",", lakh: false, shortDate: "m/d/yyyy", currency: "$" },
	{ id: "in", label: "India: 31-12-2026, 12,34,567.89", decimal: ".", group: ",", lakh: true, shortDate: "dd-mm-yyyy", currency: "₹" },
	{ id: "uk", label: "UK, Australia: 31/12/2026, 1,234,567.89", decimal: ".", group: ",", lakh: false, shortDate: "dd/mm/yyyy", currency: "£" },
	{ id: "de", label: "Germany, Spain, Italy: 31.12.2026, 1.234.567,89", decimal: ",", group: ".", lakh: false, shortDate: "dd.mm.yyyy", currency: "€" },
	{ id: "fr", label: "France: 31/12/2026, 1 234 567,89", decimal: ",", group: "\u00a0", lakh: false, shortDate: "dd/mm/yyyy", currency: "€" },
	{ id: "iso", label: "ISO: 2026-12-31, 1,234,567.89", decimal: ".", group: ",", lakh: false, shortDate: "yyyy-mm-dd", currency: "$" },
];

/** The closest region for a browser language such as "en-IN". */
export function regionFor(language: string): Region {
	const [lang, ...rest] = language.toLowerCase().split("-");
	const country = rest[rest.length - 1] ?? "";
	const pick = (id: string) => REGIONS.find((r) => r.id === id);
	if (country === "in" || ["hi", "bn", "ta", "te", "mr", "gu", "kn", "ml", "pa"].includes(lang)) return pick("in");
	if (country === "us" || language.toLowerCase() === "en") return pick("us");
	if (lang === "en") return country === "ca" ? pick("iso") : pick("uk");
	if (lang === "fr") return pick("fr");
	if (["de", "es", "it", "nl", "pt", "da", "id", "tr", "el", "ro", "hr", "sl"].includes(lang)) return country === "mx" ? pick("uk") : pick("de");
	if (["sv", "lt", "hu", "zh", "ko", "ja"].includes(lang)) return pick("iso");
	return pick("uk");
}

const ACCOUNTING = (symbol: string, digits: string) => `_(${symbol}* ${digits}_);_(${symbol}* \\(${digits}\\);_(${symbol}* "-"_);_(@_)`;

/** Format codes that a workbook refers to by number only. */
export function builtinFormat(id: number, region: Region): string {
	const cash = `"${region.currency}"`;
	switch (id) {
		case 1: return "0";
		case 2: return "0.00";
		case 3: return "#,##0";
		case 4: return "#,##0.00";
		case 5: return `${cash}#,##0_);\\(${cash}#,##0\\)`;
		case 6: return `${cash}#,##0_);[Red]\\(${cash}#,##0\\)`;
		case 7: return `${cash}#,##0.00_);\\(${cash}#,##0.00\\)`;
		case 8: return `${cash}#,##0.00_);[Red]\\(${cash}#,##0.00\\)`;
		case 9: return "0%";
		case 10: return "0.00%";
		case 11: return "0.00E+00";
		case 12: return "# ?/?";
		case 13: return "# ??/??";
		case 15: return "d-mmm-yy";
		case 16: return "d-mmm";
		case 17: return "mmm-yy";
		case 18: return "h:mm AM/PM";
		case 19: return "h:mm:ss AM/PM";
		case 20: return "h:mm";
		case 21: return "h:mm:ss";
		case 22: return `${region.shortDate} h:mm`;
		case 37: return "#,##0_);\\(#,##0\\)";
		case 38: return "#,##0_);[Red]\\(#,##0\\)";
		case 39: return "#,##0.00_);\\(#,##0.00\\)";
		case 40: return "#,##0.00_);[Red]\\(#,##0.00\\)";
		case 41: return ACCOUNTING("", "#,##0");
		case 42: return ACCOUNTING(cash, "#,##0");
		case 43: return ACCOUNTING("", "#,##0.00");
		case 44: return ACCOUNTING(cash, "#,##0.00");
		case 45: return "mm:ss";
		case 46: return "[h]:mm:ss";
		case 47: return "mm:ss.0";
		case 48: return "##0.0E+0";
		case 49: return "@";
		default: return id === 14 || (id >= 27 && id <= 36) || (id >= 50 && id <= 58) ? region.shortDate : "General";
	}
}

type Token =
	| { kind: "text"; value: string }
	| { kind: "digit"; value: string }
	| { kind: "point" | "comma" | "percent" | "slash" | "general" | "at" }
	| { kind: "exponent"; plus: boolean }
	| { kind: "date"; value: string };

interface Section {
	tokens: Token[];
	date: boolean;
	colour: string;
	/** Windows language number from [$-409], used for month names. */
	language: number;
	test: ((n: number) => boolean) | null;
}

export interface Shown {
	text: string;
	/** Colour set by the format itself, for example [Red], as six hex digits. */
	colour: string;
}

const COLOURS: Record<string, string> = {
	black: "000000", white: "ffffff", red: "ff0000", green: "00ff00", blue: "0000ff", yellow: "ffff00", magenta: "ff00ff", cyan: "00ffff",
};

const LANGUAGES: Record<number, string> = {
	0x07: "de", 0x0a: "es", 0x0c: "fr", 0x10: "it", 0x13: "nl", 0x15: "pl", 0x16: "pt", 0x19: "ru", 0x1d: "sv", 0x1f: "tr", 0x39: "hi",
	0x05: "cs", 0x06: "da", 0x08: "el", 0x0b: "fi", 0x0e: "hu", 0x14: "nb", 0x18: "ro", 0x21: "id", 0x22: "uk",
};

function splitSections(code: string): string[] {
	const out = [""];
	for (let i = 0; i < code.length; i++) {
		const c = code[i];
		let end = i;
		if (c === ";") {
			out.push("");
			continue;
		}
		if (c === '"') end = code.indexOf('"', i + 1);
		else if (c === "[") end = code.indexOf("]", i + 1);
		else if (c === "\\" || c === "_" || c === "*") end = i + 1;
		if (end < 0 || end >= code.length) end = code.length - 1;
		out[out.length - 1] += code.slice(i, end + 1);
		i = end;
	}
	return out;
}

function comparison(op: string, limit: number): (n: number) => boolean {
	switch (op) {
		case "<": return (n) => n < limit;
		case "<=": return (n) => n <= limit;
		case ">": return (n) => n > limit;
		case ">=": return (n) => n >= limit;
		case "<>": return (n) => n !== limit;
		default: return (n) => n === limit;
	}
}

function readSection(code: string): Section {
	const section: Section = { tokens: [], date: false, colour: "", language: 0, test: null };
	const bare = code.replace(/"[^"]*"?/g, "").replace(/[\\_*]./g, "");
	section.date = /[ydhs]|m/i.test(bare.replace(/\[[^\]]*\]/g, "").replace(/general/gi, "")) || /\[(h+|m+|s+)\]/i.test(bare);
	const { tokens } = section;
	const text = (value: string) => {
		const last = tokens[tokens.length - 1];
		if (last?.kind === "text") last.value += value;
		else if (value) tokens.push({ kind: "text", value });
	};
	for (let i = 0; i < code.length; ) {
		const c = code[i];
		if (c === '"') {
			const end = code.indexOf('"', i + 1);
			text(code.slice(i + 1, end < 0 ? undefined : end));
			i = end < 0 ? code.length : end + 1;
		} else if (c === "\\") {
			text(code[i + 1] ?? "");
			i += 2;
		} else if (c === "_") {
			// Leaves the width of the next character empty.
			text(" ");
			i += 2;
		} else if (c === "*") {
			// Repeats a character to fill the cell; the column is not known here, so one space stands in.
			text(code[i + 1] === " " ? " " : "");
			i += 2;
		} else if (c === "[") {
			const end = code.indexOf("]", i);
			const inside = code.slice(i + 1, end < 0 ? undefined : end);
			i = end < 0 ? code.length : end + 1;
			const test = /^(<=|>=|<>|<|>|=)\s*(-?[\d.]+(?:E[+-]?\d+)?)$/i.exec(inside);
			const numbered = /^color\s?(\d+)$/i.exec(inside);
			if (/^(h+|m+|s+)$/i.test(inside)) tokens.push({ kind: "date", value: `[${inside.toLowerCase()}]` });
			else if (test) section.test = comparison(test[1], Number(test[2]));
			else if (inside.startsWith("$")) {
				const dash = inside.lastIndexOf("-");
				text(inside.slice(1, dash < 0 ? undefined : dash));
				if (dash >= 0) section.language = Number.parseInt(inside.slice(dash + 1), 16) || 0;
			} else if (numbered) section.colour = indexedColour(Number(numbered[1]) + 7);
			else section.colour = COLOURS[inside.toLowerCase()] ?? section.colour;
		} else if (/^general/i.test(code.slice(i))) {
			tokens.push({ kind: "general" });
			i += 7;
		} else if (c === "@") {
			tokens.push({ kind: "at" });
			i++;
		} else if (section.date) {
			const rest = code.slice(i);
			const last = tokens[tokens.length - 1];
			const afterSeconds = last?.kind === "date" && last.value.includes("s");
			const found = /^(am\/pm|a\/p)/i.exec(rest) ?? /^(y+|m+|d+|h+|s+|e+|g+)/i.exec(rest) ?? (afterSeconds ? /^\.0+/.exec(rest) : null);
			if (found) tokens.push({ kind: "date", value: found[0].toLowerCase() });
			else text(c);
			i += found ? found[0].length : 1;
		} else {
			if (c === "0" || c === "#" || c === "?") tokens.push({ kind: "digit", value: c });
			else if (c === ".") tokens.push({ kind: "point" });
			else if (c === ",") tokens.push({ kind: "comma" });
			else if (c === "%") tokens.push({ kind: "percent" });
			else if (c === "/") tokens.push({ kind: "slash" });
			else if (/^e[+-]/i.test(code.slice(i))) {
				tokens.push({ kind: "exponent", plus: code[i + 1] === "+" });
				i++;
			} else text(c);
			i++;
		}
	}
	return section;
}

const parsed = new Map<string, Section[]>();

function sectionsOf(code: string): Section[] {
	let sections = parsed.get(code);
	if (!sections) {
		sections = splitSections(code).map(readSection);
		parsed.set(code, sections);
	}
	return sections;
}

/** Shows one value the way its cell does. */
export function showValue(value: number | string | boolean, code: string, region: Region, date1904 = false): Shown {
	if (typeof value === "boolean") return { text: value ? "TRUE" : "FALSE", colour: "" };
	const sections = sectionsOf(code || "General");
	if (typeof value === "string") {
		const section = sections.length > 3 ? sections[3] : sections.length === 1 && sections[0].tokens.some((t) => t.kind === "at") ? sections[0] : null;
		if (!section || !section.tokens.some((t) => t.kind === "at" || t.kind === "text")) return { text: value, colour: "" };
		return { text: section.tokens.map((t) => (t.kind === "at" ? value : t.kind === "text" ? t.value : "")).join("").trim() || value, colour: section.colour };
	}
	const { section, unsigned } = chooseSection(sections, value);
	const negative = value < 0 && !unsigned;
	const n = Math.abs(value);
	let text: string;
	if (section.tokens.length === 0) text = "";
	else if (section.date) text = showDate(value, section, date1904) ?? showGeneral(value, region);
	else if (section.tokens.some((t) => t.kind === "general")) {
		text = (negative ? "-" : "") + section.tokens.map((t) => (t.kind === "general" ? showGeneral(n, region) : t.kind === "text" ? t.value : t.kind === "percent" ? "%" : "")).join("");
	} else if (section.tokens.some((t) => t.kind === "at")) {
		text = (negative ? "-" : "") + section.tokens.map((t) => (t.kind === "at" ? showGeneral(n, region) : t.kind === "text" ? t.value : "")).join("");
	} else text = (negative ? "-" : "") + (showFraction(n, section.tokens) ?? showNumber(n, section.tokens, region));
	return { text: text.replace(/^ +/, ""), colour: section.colour };
}

function chooseSection(sections: Section[], n: number): { section: Section; unsigned: boolean } {
	if (sections.some((s) => s.test)) {
		const usable = sections.slice(0, 3);
		const index = usable.findIndex((s, i) => (s.test ? s.test(n) : i === usable.length - 1 || (i === 0 ? n > 0 : n < 0)));
		const section = usable[index < 0 ? usable.length - 1 : index];
		// A section written only for negative numbers brings its own sign.
		return { section, unsigned: Boolean(n < 0 && section.test && !section.test(0) && !section.test(1) && sections.length > 1) };
	}
	if (sections.length === 1) return { section: sections[0], unsigned: false };
	if (n < 0) return { section: sections[1], unsigned: true };
	if (n === 0 && sections.length > 2) return { section: sections[2], unsigned: false };
	return { section: sections[0], unsigned: false };
}

/**
 * A stored date as 2026-12-31, 2026-12-31 14:05:00 or 14:05:00, whatever order the cell shows it in.
 * Null when the format does not show a date, so that the number itself should be written.
 */
export function isoFromSerial(serial: number, code: string, date1904 = false): string | null {
	const { section } = chooseSection(sectionsOf(code || "General"), serial);
	if (!section.date || serial < 0 || serial >= 2_958_466) return null;
	const shown = section.tokens.flatMap((token) => (token.kind === "date" ? [token.value] : []));
	let day = Math.floor(serial);
	let seconds = Math.round((serial - day) * 86_400);
	if (seconds >= 86_400) {
		seconds = 0;
		day++;
	}
	const pad = (n: number) => String(n).padStart(2, "0");
	const rest = `${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
	if (shown.some((value) => value.startsWith("["))) return `${pad(day * 24 + Math.floor(seconds / 3600))}:${rest}`;
	const clock = `${pad(Math.floor(seconds / 3600))}:${rest}`;
	const hasClock = shown.some((value) => /^[hs]/.test(value));
	if (hasClock && !shown.some((value) => /^[yde]/.test(value))) return clock;
	const { year, month, day: date } = datePartsOf(day, date1904);
	const iso = `${String(year).padStart(4, "0")}-${pad(month)}-${pad(date)}`;
	return hasClock || seconds > 0 ? `${iso} ${clock}` : iso;
}

/** Rounds half away from zero on the 15 digits Excel keeps, not on the binary value. */
function roundDigits(n: number, places: number): { whole: string; part: string } {
	const [mantissa, exponent] = n.toExponential(14).split("e");
	let digits = mantissa.replace(".", "");
	let point = Number(exponent) + 1;
	if (point <= 0) {
		digits = "0".repeat(1 - point) + digits;
		point = 1;
	}
	digits = digits.padEnd(point + places + 1, "0");
	const cut = point + places;
	const up = digits.charCodeAt(cut) >= 53;
	let kept = digits.slice(0, cut);
	if (up) {
		const list = [...kept];
		let i = list.length - 1;
		while (i >= 0 && list[i] === "9") list[i--] = "0";
		if (i >= 0) list[i] = String(Number(list[i]) + 1);
		else {
			list.unshift("1");
			point++;
		}
		kept = list.join("");
	}
	return { whole: kept.slice(0, point).replace(/^0+/, ""), part: kept.slice(point) };
}

const trimZeros = (part: string) => part.replace(/0+$/, "");

/** The General format, except that whole numbers of up to 15 digits are written out instead of as 9.19877E+11. */
export function showGeneral(value: number, region: Region): string {
	if (!Number.isFinite(value)) return String(value);
	const sign = value < 0 ? "-" : "";
	const n = Math.abs(value);
	if (n === 0) return "0";
	if (Number.isInteger(n) && n < 1e15) return sign + String(n);
	if (n >= 1e11 || n < 1e-4) {
		const [mantissa, exponent] = n.toExponential(5).split("e");
		const e = Number(exponent);
		return `${sign}${mantissa.replace(/\.?0+$/, "").replace(".", region.decimal)}E${e < 0 ? "-" : "+"}${String(Math.abs(e)).padStart(2, "0")}`;
	}
	const wholeDigits = Math.max(1, Math.floor(Math.log10(n)) + 1);
	const { whole, part } = roundDigits(n, Math.max(0, 10 - wholeDigits));
	const rest = trimZeros(part);
	return sign + (whole || "0") + (rest ? region.decimal + rest : "");
}

function fillWhole(whole: string, slots: number[], tokens: Token[], out: string[], grouped: boolean, region: Region): void {
	let left = whole;
	let placed = 0;
	const next = (digit: string) => {
		const every = region.lakh && placed > 3 ? 2 : 3;
		const at = region.lakh && placed > 3 ? placed - 3 : placed;
		const mark = grouped && placed > 0 && at % every === 0 && digit.trim() ? region.group : "";
		placed++;
		return digit + mark;
	};
	for (let i = slots.length - 1; i >= 0; i--) {
		const token = tokens[slots[i]] as { value: string };
		let shown = "";
		if (left) {
			shown = next(left[left.length - 1]);
			left = left.slice(0, -1);
		} else if (token.value === "0") shown = next("0");
		else if (token.value === "?") shown = next(" ");
		if (i === 0) {
			while (left) {
				shown = next(left[left.length - 1]) + shown;
				left = left.slice(0, -1);
			}
		}
		out[slots[i]] = shown;
	}
}

function showNumber(input: number, tokens: Token[], region: Region): string {
	const out = tokens.map((t) => (t.kind === "text" ? t.value : t.kind === "percent" ? "%" : t.kind === "slash" ? "/" : ""));
	const exponentAt = tokens.findIndex((t) => t.kind === "exponent");
	const mainEnd = exponentAt < 0 ? tokens.length : exponentAt;
	const pointAt = tokens.findIndex((t, i) => t.kind === "point" && i < mainEnd);
	const digitsIn = (from: number, to: number) => tokens.flatMap((t, i) => (t.kind === "digit" && i >= from && i < to ? [i] : []));
	const wholeSlots = digitsIn(0, pointAt < 0 ? mainEnd : pointAt);
	const partSlots = pointAt < 0 ? [] : digitsIn(pointAt, mainEnd);
	let n = input;
	let grouped = false;
	for (const [i, token] of tokens.entries()) {
		if (token.kind === "percent") n *= 100;
		if (token.kind !== "comma") continue;
		if (wholeSlots.some((s) => s < i) && wholeSlots.some((s) => s > i)) grouped = true;
		else if (wholeSlots.some((s) => s < i)) n /= 1000;
		else out[i] = ",";
	}
	let shownExponent = "";
	if (exponentAt >= 0) {
		const step = Math.max(1, wholeSlots.length);
		let e = n === 0 ? 0 : Math.floor(Number(n.toExponential(14).split("e")[1]) / step) * step;
		// Rounding can carry 9.996 to 10.00, which moves the exponent.
		if (n !== 0 && roundDigits(n / 10 ** e, partSlots.length).whole.length > step) e += step;
		n = n / 10 ** e;
		const width = tokens.filter((t, i) => t.kind === "digit" && i > exponentAt).length;
		const sign = e < 0 ? "-" : (tokens[exponentAt] as { plus: boolean }).plus ? "+" : "";
		shownExponent = `E${sign}${String(Math.abs(e)).padStart(width, "0")}`;
		out[exponentAt] = shownExponent;
	}
	const { whole, part } = roundDigits(n, partSlots.length);
	fillWhole(whole, wholeSlots, tokens, out, grouped, region);
	if (wholeSlots.length === 0 && whole && pointAt >= 0) out[pointAt] = whole;
	if (pointAt >= 0) out[pointAt] += region.decimal;
	const kept = trimZeros(part).length;
	for (const [i, slot] of partSlots.entries()) {
		const kind = (tokens[slot] as { value: string }).value;
		out[slot] = i < kept || kind === "0" ? part[i] : kind === "?" ? " " : "";
	}
	return out.join("");
}

/** Closest fraction with a denominator up to `limit`, by continued fractions. */
function closestFraction(x: number, limit: number): [number, number] {
	let [h0, k0, h1, k1] = [0, 1, 1, 0];
	let rest = x;
	for (let i = 0; i < 30; i++) {
		const whole = Math.floor(rest);
		const h2 = whole * h1 + h0;
		const k2 = whole * k1 + k0;
		if (k2 > limit) {
			// The best answer may lie between two steps of the expansion.
			const steps = Math.floor((limit - k0) / k1);
			const [h, k] = [steps * h1 + h0, steps * k1 + k0];
			return k > 0 && Math.abs(x - h / k) < Math.abs(x - h1 / k1) ? [h, k] : [h1, k1];
		}
		[h0, k0, h1, k1] = [h1, k1, h2, k2];
		if (rest - whole < 1e-10) break;
		rest = 1 / (rest - whole);
	}
	return [h1, k1];
}

function showFraction(n: number, tokens: Token[]): string | null {
	const slash = tokens.findIndex((t) => t.kind === "slash");
	if (slash < 1 || tokens[slash - 1].kind !== "digit") return null;
	let top = slash;
	while (top > 0 && tokens[top - 1].kind === "digit") top--;
	let end = slash + 1;
	while (tokens[end]?.kind === "digit") end++;
	let fixed = 0;
	const after = tokens[slash + 1];
	if (end === slash + 1) {
		fixed = after?.kind === "text" ? Number.parseInt(after.value, 10) || 0 : 0;
		if (!fixed) return null;
		end++;
	}
	const mixed = tokens.some((t, i) => t.kind === "digit" && i < top);
	const width = slash - top;
	let whole = mixed ? Math.floor(n + 1e-12) : 0;
	let [a, b] = fixed ? [Math.round((n - whole) * fixed), fixed] : closestFraction(Math.max(0, n - whole), 10 ** (end - slash - 1) - 1);
	if (mixed && a === b) {
		whole++;
		[a, b] = [0, 1];
	}
	const text = (from: number, to: number) => tokens.slice(from, to).map((t) => (t.kind === "text" ? t.value : "")).join("");
	const tail = tokens.slice(end).map((t) => (t.kind === "text" ? t.value : "")).join("");
	const fraction = mixed && a === 0 ? "" : `${String(a).padStart(width, " ")}/${b}`;
	return `${mixed ? (whole || !fraction ? whole : "") + (fraction ? text(0, top) : "") : text(0, top)}${fraction}${tail}`;
}

export interface DateParts {
	year: number;
	month: number;
	day: number;
	weekday: number;
}

/** Day number to calendar date, including the 29 February 1900 that Excel counts by mistake. */
export function datePartsOf(serialDay: number, date1904 = false): DateParts {
	const day = serialDay + (date1904 ? 1462 : 0);
	if (day === 60) return { year: 1900, month: 2, day: 29, weekday: 3 };
	if (day === 0) return { year: 1900, month: 1, day: 0, weekday: 6 };
	const date = new Date(Date.UTC(1899, 11, day < 60 ? 31 : 30) + day * 86_400_000);
	return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), weekday: (day - 1) % 7 };
}

function calendarName(kind: "month" | "weekday", style: "long" | "short", index: number, language: number): string {
	const locale = LANGUAGES[language & 0xff] ?? "en-US";
	// 1 January 2023 was a Sunday.
	const date = kind === "month" ? Date.UTC(2023, index - 1, 1) : Date.UTC(2023, 0, 1 + index);
	return new Intl.DateTimeFormat(locale, { [kind]: style, timeZone: "UTC" }).format(date);
}

function showDate(serial: number, section: Section, date1904: boolean): string | null {
	if (serial < 0 || serial >= 2_958_466) return null;
	const tokens = section.tokens;
	const values = tokens.map((t) => (t.kind === "date" ? t.value : ""));
	const fraction = values.find((v) => v.startsWith("."))?.length ?? 1;
	const unit = 10 ** (fraction - 1);
	let day = Math.floor(serial);
	let ticks = Math.round((serial - day) * 86_400 * unit);
	if (ticks >= 86_400 * unit) {
		ticks = 0;
		day++;
	}
	const seconds = Math.floor(ticks / unit);
	const { year, month, day: date, weekday } = datePartsOf(day, date1904);
	const hour = Math.floor(seconds / 3600);
	const minute = Math.floor(seconds / 60) % 60;
	const second = seconds % 60;
	const twelve = values.some((v) => v === "am/pm" || v === "a/p");
	const pad = (n: number, width: number) => String(n).padStart(width, "0");
	const near = (i: number, step: number) => {
		for (let j = i + step; j >= 0 && j < values.length; j += step) if (values[j] && values[j] !== "am/pm" && values[j] !== "a/p") return values[j];
		return "";
	};
	return tokens
		.map((token, i) => {
			if (token.kind === "text") return token.value;
			if (token.kind !== "date") return "";
			const v = token.value;
			const clock = v[0] === "m" && v.length <= 2 && (/h/.test(near(i, -1)) || /s/.test(near(i, 1)));
			if (clock) return pad(minute, v.length);
			switch (v[0]) {
				case "y": return v.length <= 2 ? pad(year % 100, 2) : String(year);
				case "e": return String(year);
				case "m":
					if (v.length === 5) return calendarName("month", "long", month, section.language)[0];
					return v.length <= 2 ? pad(month, v.length) : calendarName("month", v.length === 3 ? "short" : "long", month, section.language);
				case "d": return v.length <= 2 ? pad(date, v.length) : calendarName("weekday", v.length === 3 ? "short" : "long", weekday, section.language);
				case "h": return pad(twelve ? hour % 12 || 12 : hour, Math.min(2, v.length));
				case "s": return pad(second, Math.min(2, v.length));
				case ".": return `.${pad(ticks % unit, v.length - 1)}`;
				case "a": return v === "a/p" ? (hour < 12 ? "A" : "P") : hour < 12 ? "AM" : "PM";
				case "[": {
					const total = v[1] === "h" ? day * 24 + hour : v[1] === "m" ? (day * 24 + hour) * 60 + minute : day * 86_400 + seconds;
					return pad(total, v.length - 2);
				}
				default: return "";
			}
		})
		.join("");
}

const EXTRA_COLOURS =
	"800000 008000 000080 808000 800080 008080 c0c0c0 808080 9999ff 993366 ffffcc ccffff 660066 ff8080 0066cc ccccff 000080 ff00ff ffff00 00ffff 800080 800000 008080 0000ff 00ccff ccffff ccffcc ffff99 99ccff ff99cc cc99ff ffcc99 3366ff 33cccc 99cc00 ffcc00 ff9900 ff6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333".split(" ");

/** Colour from Excel's old numbered palette; empty for the automatic colours. */
export function indexedColour(index: number): string {
	if (index < 0 || index > 63) return "";
	if (index < 16) return Object.values(COLOURS)[[0, 1, 2, 3, 4, 5, 6, 7][index % 8]];
	return EXTRA_COLOURS[index - 16];
}

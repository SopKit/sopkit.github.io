/** Lengths of time: reading them, adding them up and writing them out. */

/** What a two-part time such as 1:30 means. */
export type ColonStyle = "hm" | "ms";

const UNITS: Record<string, number> = { d: 86_400, h: 3600, m: 60, s: 1 };
const PART = /(\d+(?:\.\d+)?|\.\d+)\s*(days?|d|hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)(?![a-z])/gi;
const ISO = /^P(?:(\d+(?:\.\d+)?)W)?(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i;

/** Seconds in a duration written as 1h 30m, 1:30, 2:20:00, 90 min or PT1H30M. Throws with a readable message. */
export function parseDuration(raw: string, colon: ColonStyle = "hm"): number {
	const value = raw.trim();
	if (!value) throw new Error("Enter a length of time, such as 1h 30m.");
	const parts = /^(\d+):(\d{1,2})(?::(\d{1,2}(?:\.\d+)?))?$/.exec(value);
	if (parts) {
		const [, a, b, c] = parts;
		if (Number(b) >= 60 || (c !== undefined && Number(c) >= 60)) throw new Error(`"${value}" has a part of 60 or more after a colon. Use 0 to 59, or write it as 90m.`);
		if (c !== undefined) return Number(a) * 3600 + Number(b) * 60 + Number(c);
		return colon === "hm" ? Number(a) * 3600 + Number(b) * 60 : Number(a) * 60 + Number(b);
	}
	const iso = ISO.exec(value);
	if (iso && value.length > 2 && !/T$/i.test(value)) {
		const [w, d, h, m, s] = iso.slice(1).map((v) => Number(v ?? 0));
		return w * 604_800 + d * 86_400 + h * 3600 + m * 60 + s;
	}
	if (/^\d+(\.\d+)?$/.test(value)) throw new Error(`"${value}" has no unit. Write ${value}h, ${value}m or ${value}s.`);
	let seconds = 0;
	const rest = value.replace(PART, (_, count: string, unit: string) => {
		seconds += Number(count) * UNITS[unit[0].toLowerCase()];
		return "";
	});
	if (rest.replace(/[\s,]|\band\b/gi, "") !== "" || rest === value) throw new Error(`"${value}" is not a time I can read. Use 1h 30m, 1:30 or 2:20:00.`);
	return seconds;
}

export interface SumLine {
	/** Line number in the text box, from 1. */
	line: number;
	text: string;
	seconds: number;
	running: number;
}

export type SumResult = { lines: SumLine[]; total: number } | { error: string };

/** Adds up one time per line. A line that starts with a minus sign is taken away. */
export function sumDurations(raw: string, colon: ColonStyle): SumResult {
	const lines: SumLine[] = [];
	let running = 0;
	const rows = raw.split(/\r?\n/);
	for (let i = 0; i < rows.length; i++) {
		const text = rows[i].trim();
		if (!text) continue;
		const minus = /^[-−–]/.test(text);
		try {
			const seconds = (minus ? -1 : 1) * parseDuration(text.replace(/^[-−–+]\s*/, ""), colon);
			running = clean(running + seconds);
			lines.push({ line: i + 1, text, seconds, running });
		} catch (error) {
			return { error: `Line ${i + 1}: ${(error as Error).message}` };
		}
	}
	return lines.length ? { lines, total: running } : { error: "Enter at least one time, such as 1h 30m." };
}

/** Removes binary rounding noise below a millionth of a second. */
function clean(seconds: number): number {
	return Math.round(seconds * 1e6) / 1e6;
}

function split(seconds: number) {
	const total = clean(Math.abs(seconds));
	const whole = Math.floor(total);
	return { sign: seconds < 0 && total > 0 ? "-" : "", hours: Math.floor(whole / 3600), minutes: Math.floor(whole / 60) % 60, whole: whole % 60, second: clean((whole % 60) + (total - whole)) };
}

/** 27:05:09, with hours running past 24. */
export function clock(seconds: number): string {
	const { sign, hours, minutes, whole, second } = split(seconds);
	const fraction = second === whole ? "" : String(second).replace(/^\d+/, "");
	return `${sign}${hours}:${String(minutes).padStart(2, "0")}:${String(whole).padStart(2, "0")}${fraction}`;
}

/** 27 h 5 min 9 s, leaving out parts that are zero. */
export function words(seconds: number): string {
	const { sign, hours, minutes, second } = split(seconds);
	const parts = [hours && `${hours.toLocaleString("en-US")} h`, minutes && `${minutes} min`, second && `${second} s`].filter(Boolean);
	return parts.length ? sign + parts.join(" ") : "0 min";
}

export function isoDuration(seconds: number): string {
	const { sign, hours, minutes, second } = split(seconds);
	const body = `${hours ? `${hours}H` : ""}${minutes ? `${minutes}M` : ""}${second ? `${second}S` : ""}`;
	return `${sign}PT${body || "0S"}`;
}

/** Hours as a decimal, for payroll and invoices: 7:45 is 7.75. */
export function decimalHours(seconds: number, places = 2): string {
	return (clean(seconds) / 3600).toLocaleString("en-US", { maximumFractionDigits: places });
}

/** Seconds after midnight for HH:MM or HH:MM:SS, the value of a time input. */
export function parseTimeOfDay(raw: string): number | null {
	const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(raw.trim());
	if (!match) return null;
	const [h, m, s] = [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)];
	return h < 24 && m < 60 && s < 60 ? h * 3600 + m * 60 + s : null;
}

export interface ShiftedClock {
	/** Seconds after midnight. */
	time: number;
	/** Midnights crossed: 1 is the next day, -1 the day before. */
	days: number;
}

export function shiftClock(start: number, seconds: number): ShiftedClock {
	const at = clean(start + seconds);
	const days = Math.floor(at / 86_400);
	return { time: clean(at - days * 86_400), days };
}

export function clock24(time: number): string {
	const { hours, minutes, whole } = split(time);
	return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}${whole ? `:${String(whole).padStart(2, "0")}` : ""}`;
}

export function clock12(time: number): string {
	const { hours, minutes, whole } = split(time);
	return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")}${whole ? `:${String(whole).padStart(2, "0")}` : ""} ${hours < 12 ? "am" : "pm"}`;
}

/** Time from one clock reading to the next. An end earlier than the start is on the next day. */
export function betweenClocks(start: number, end: number): { seconds: number; nextDay: boolean } {
	const nextDay = end < start;
	return { seconds: end - start + (nextDay ? 86_400 : 0), nextDay };
}

export interface MomentGap {
	/** Real elapsed time. */
	seconds: number;
	/** Seconds the clocks moved in between: 3600 when they went forward an hour. */
	clockChange: number;
}

/** Elapsed time between two local date-times (YYYY-MM-DDTHH:MM) on this device's time zone rules. */
export function betweenMoments(startRaw: string, endRaw: string): MomentGap | null {
	const start = new Date(startRaw);
	const end = new Date(endRaw);
	if (!startRaw || !endRaw || Number.isNaN(+start) || Number.isNaN(+end)) return null;
	return { seconds: (+end - +start) / 1000, clockChange: (start.getTimezoneOffset() - end.getTimezoneOffset()) * 60 };
}

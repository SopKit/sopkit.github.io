/**
 * Reads one moment written in a common format and writes it in the ISO 8601
 * forms and the older formats that APIs, logs and mail headers use. Dates are
 * checked against the calendar: 2026-02-30 is an error, where the browser's own
 * Date constructor would quietly turn it into 2 March.
 */
import { daysInMonth, isoDate, MONTHS, toDay, WEEKDAYS } from "./calendar";

const MINUTE = 60_000;

/** Minutes ahead of UTC in a zone at one moment; India is 330. */
export function zoneOffset(ms: number, zone: string): number {
	if (zone === "UTC") return 0;
	const parts = Object.fromEntries(
		new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", era: "short", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" })
			.formatToParts(ms)
			.map(({ type, value }) => [type, value]),
	);
	const year = parts.era?.startsWith("B") ? 1 - Number(parts.year) : Number(parts.year);
	const wall = new Date(0);
	wall.setUTCFullYear(year, Number(parts.month) - 1, Number(parts.day));
	wall.setUTCHours(Number(parts.hour), Number(parts.minute), Number(parts.second));
	return Math.round((wall.getTime() - Math.floor(ms / 1000) * 1000) / 1000) / 60;
}

export interface ParsedMoment {
	ms: number;
	/** What the text was read as, shown to the visitor. */
	readAs: string;
}

/** Turns a wall-clock time in a zone into a moment. Clock changes are reported, not guessed. */
function fromWall(wall: number, zone: string): ParsedMoment {
	const fits = [...new Set([wall - 86_400_000, wall, wall + 86_400_000].map((probe) => wall - zoneOffset(probe, zone) * MINUTE))]
		.filter((ms) => ms + zoneOffset(ms, zone) * MINUTE === wall)
		.sort((a, b) => a - b);
	if (fits.length === 0) throw new Error(`That time did not happen in ${zone}: the clocks skipped it when they went forward.`);
	return { ms: fits[0], readAs: fits.length > 1 ? `local time in ${zone}; it happened twice that night, and the first one is shown` : `local time in ${zone}` };
}

function wallTime(year: number, month: number, day: number, hour = 0, minute = 0, second = 0, milli = 0): number {
	if (month < 1 || month > 12) throw new Error("The month must be 01 to 12.");
	const last = daysInMonth(year, month);
	if (day < 1 || day > last) throw new Error(`${MONTHS[month - 1]} ${year} has ${last} days.`);
	const endOfDay = hour === 24 && minute === 0 && second === 0 && milli === 0;
	if ((hour > 23 && !endOfDay) || minute > 59) throw new Error("The time must be between 00:00 and 23:59.");
	if (second > 59) throw new Error("Seconds go from 00 to 59. Unix time and JavaScript have no leap seconds.");
	return toDay(year, month, day) * 86_400_000 + ((hour * 60 + minute) * 60 + second) * 1000 + milli;
}

function offsetMinutes(text: string): number {
	if (/^(z|gmt|utc?|[+-]00:?00)$/i.test(text)) return 0;
	const [, sign, h, m = "0"] = /^([+-])(\d{2}):?(\d{2})?$/.exec(text) ?? [];
	if (!sign || Number(h) > 23 || Number(m) > 59) throw new Error(`"${text}" is not a UTC offset. Write it like +05:30 or Z.`);
	return (sign === "-" ? -1 : 1) * (Number(h) * 60 + Number(m));
}

const EXTENDED = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:[.,](\d+))?)?\s*(z|utc|gmt|[+-]\d{2}(?::?\d{2})?)?)?$/i;
const BASIC = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(?:(\d{2})(?:[.,](\d+))?)?(z|[+-]\d{2}(?::?\d{2})?)?$/i;
const MAIL = /^(?:[a-z]{3,9},?\s+)?(\d{1,2})[ -]([a-z]{3})[a-z]*[ -](\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?\s*(gmt|utc?|z|[+-]\d{4})?$/i;

export function parseMoment(raw: string, zone: string): ParsedMoment {
	const text = raw.trim();
	if (!text) throw new Error("Enter a date, such as 2026-04-15T12:00:00Z.");
	if (/^-?\d+(\.\d+)?$/.test(text)) {
		const n = Number(text);
		// Seconds reach 12 digits only in the year 5138, so longer numbers are milliseconds.
		const seconds = Math.abs(n) < 1e11;
		const ms = Math.round(seconds ? n * 1000 : n);
		if (Math.abs(ms) > 8.64e15) throw new Error("That number is too large for a date.");
		return { ms, readAs: seconds ? "Unix time in seconds" : "Unix time in milliseconds" };
	}
	const mail = MAIL.exec(text);
	const match = mail ? [text, mail[3], String(MONTHS.findIndex((m) => m.slice(0, 3).toLowerCase() === mail[2].toLowerCase()) + 1), mail[1], mail[4], mail[5], mail[6], undefined, mail[7]] : (EXTENDED.exec(text) ?? BASIC.exec(text));
	if (!match) {
		if (/^\d{1,4}[/.]\d{1,2}[/.]\d{1,4}/.test(text)) throw new Error("Dates with slashes or dots are read differently in different countries. Write year-month-day, such as 2026-04-15.");
		throw new Error("I cannot read that date. Use a form such as 2026-04-15T12:00:00Z, 2026-04-15 17:30 or 1776254400.");
	}
	const [, y, mo, d, h, mi, s, fraction, offset] = match;
	const milli = fraction ? Math.floor(Number(`0.${fraction}`) * 1000 + 1e-6) : 0;
	const wall = wallTime(Number(y), Number(mo), Number(d), Number(h ?? 0), Number(mi ?? 0), Number(s ?? 0), milli);
	if (offset) {
		const minutes = offsetMinutes(offset);
		return { ms: wall - minutes * MINUTE, readAs: minutes === 0 ? "a UTC time" : `a time with UTC offset ${offsetText(minutes)}` };
	}
	const local = fromWall(wall, zone);
	return h === undefined ? { ...local, readAs: `midnight at the start of that day in ${zone}` } : local;
}

const two = (n: number) => String(n).padStart(2, "0");

export function offsetText(minutes: number, colon = ":"): string {
	const total = Math.round(Math.abs(minutes));
	return `${minutes < 0 ? "-" : "+"}${two(Math.floor(total / 60))}${colon}${two(total % 60)}`;
}

/** ISO week date. Week 1 is the week with the year's first Thursday. */
export function weekDate(day: number): string {
	const weekday = ((((day + 3) % 7) + 7) % 7) + 1; // 1970-01-01 was a Thursday; Monday is 1.
	const thursday = day - weekday + 4;
	const year = Number(isoDate(thursday).slice(0, 4));
	const week = Math.floor((thursday - toDay(year, 1, 1)) / 7) + 1;
	return `${String(year).padStart(4, "0")}-W${two(week)}-${weekday}`;
}

export interface FormatRow {
	label: string;
	value: string;
	note: string;
}

export function formatMoment(ms: number, zone: string): FormatRow[] {
	const parts = (offset: number) => {
		const at = new Date(ms + offset * MINUTE);
		const day = Math.floor((ms + offset * MINUTE) / 86_400_000);
		const time = `${two(at.getUTCHours())}:${two(at.getUTCMinutes())}:${two(at.getUTCSeconds())}`;
		return { at, day, date: isoDate(day), time };
	};
	const milli = ((ms % 1000) + 1000) % 1000;
	const fraction = milli ? `.${String(milli).padStart(3, "0")}` : "";
	const offset = zoneOffset(ms, zone);
	const utc = parts(0);
	const local = parts(offset);
	const mail = (p: ReturnType<typeof parts>) => `${WEEKDAYS[p.at.getUTCDay()].slice(0, 3)}, ${two(p.at.getUTCDate())} ${MONTHS[p.at.getUTCMonth()].slice(0, 3)} ${p.date.slice(0, 4)} ${p.time}`;
	const year = Number(local.date.slice(0, 4));
	return [
		{ label: "ISO 8601 in UTC", value: `${utc.date}T${utc.time}${fraction}Z`, note: "Also valid RFC 3339. The usual choice for APIs and databases." },
		{ label: "ISO 8601 with offset", value: `${local.date}T${local.time}${fraction}${offsetText(offset)}`, note: `The same moment on the clock in ${zone}.` },
		{ label: "ISO 8601 basic format", value: `${utc.date}T${utc.time}${fraction}Z`.replace(/[-:]/g, ""), note: "No hyphens or colons, so it is safe in file names." },
		{ label: "Calendar date", value: local.date, note: `The day in ${zone}.` },
		{ label: "Week date", value: weekDate(local.day), note: "Year, week number and weekday, where Monday is 1." },
		{ label: "Ordinal date", value: `${local.date.slice(0, 4)}-${String(local.day - toDay(year, 1, 1) + 1).padStart(3, "0")}`, note: "Year and day of the year." },
		{ label: "RFC 2822", value: `${mail(local)} ${offsetText(offset, "")}`, note: "Email headers and RSS feeds." },
		{ label: "HTTP date", value: `${mail(utc)} GMT`, note: "Last-Modified, Expires and cookie headers. Always in GMT." },
		{ label: "Unix time (seconds)", value: String(Math.floor(ms / 1000)), note: "Whole seconds since 1 January 1970 UTC." },
		{ label: "Unix time (milliseconds)", value: String(ms), note: "What Date.now() returns in JavaScript." },
	];
}

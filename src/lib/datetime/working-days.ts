/** Counts working days, with any weekly days off and a list of holidays. */
import { fromDay, isoDate, MAX_DAY, MIN_DAY, MONTHS, parseDate } from "./calendar";

export interface Holiday {
	day: number;
	name: string;
}

export interface HolidayList {
	holidays: Holiday[];
	/** Lines that could not be read, as typed. */
	bad: string[];
}

const MONTH_NAMES = MONTHS.map((m) => m.toLowerCase());
const monthNumber = (word: string) => MONTH_NAMES.findIndex((m) => word.length >= 3 && m.startsWith(word.toLowerCase())) + 1;

/**
 * One holiday per line, with an optional name after the date. Reads
 * 2027-01-26, 26 January 2027 and January 26, 2027. 03/04/2027 is refused,
 * because it is March in one country and April in another.
 */
export function parseHolidays(raw: string): HolidayList {
	const byDay = new Map<number, string>();
	const bad: string[] = [];
	for (const line of raw.split(/\r?\n/)) {
		const text = line.trim();
		if (!text) continue;
		let day: number | null = null;
		let rest = "";
		let match = /^(\d{4}-\d{2}-\d{2})(?!\d)(.*)$/.exec(text);
		if (match) {
			day = parseDate(match[1]);
			rest = match[2];
		} else if ((match = /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\.?,?\s+(\d{4})(?!\d)(.*)$/i.exec(text))) {
			day = named(match[3], match[2], match[1]);
			rest = match[4];
		} else if ((match = /^([a-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})(?!\d)(.*)$/i.exec(text))) {
			day = named(match[3], match[1], match[2]);
			rest = match[4];
		}
		if (day === null) bad.push(text);
		else {
			const name = rest.replace(/^[\s,:;–-]+/, "").trim();
			byDay.set(day, byDay.get(day) || name);
		}
	}
	return { holidays: [...byDay].map(([day, name]) => ({ day, name })).sort((a, b) => a.day - b.day), bad };
}

function named(year: string, month: string, date: string): number | null {
	const m = monthNumber(month);
	return m === 0 ? null : parseDate(`${year}-${String(m).padStart(2, "0")}-${date.padStart(2, "0")}`);
}

export interface DayCount {
	calendarDays: number;
	workingDays: number;
	/** Weekly days off inside the period. */
	daysOff: number;
	/** Holidays that took a working day away. */
	holidays: Holiday[];
	/** Holidays inside the period that were days off anyway. */
	holidaysOnDaysOff: Holiday[];
}

/** Both ends count, as in NETWORKDAYS. `daysOff` holds weekday numbers, 0 is Sunday. */
export function countWorkingDays(from: number, to: number, daysOff: ReadonlySet<number>, holidays: readonly Holiday[]): DayCount {
	const calendarDays = to - from + 1;
	if (calendarDays <= 0) return { calendarDays: 0, workingDays: 0, daysOff: 0, holidays: [], holidaysOnDaysOff: [] };
	const weeks = Math.floor(calendarDays / 7);
	let off = weeks * daysOff.size;
	const first = fromDay(from).weekday;
	for (let i = weeks * 7; i < calendarDays; i++) if (daysOff.has((first + i) % 7)) off++;
	const inside = holidays.filter((h) => h.day >= from && h.day <= to);
	const lost = inside.filter((h) => !daysOff.has(fromDay(h.day).weekday));
	return { calendarDays, workingDays: calendarDays - off - lost.length, daysOff: off, holidays: lost, holidaysOnDaysOff: inside.filter((h) => daysOff.has(fromDay(h.day).weekday)) };
}

/** The date `count` working days after `from` (before, when negative). `from` itself is not counted, as in WORKDAY. Null when it cannot be reached. */
export function addWorkingDays(from: number, count: number, daysOff: ReadonlySet<number>, holidays: readonly Holiday[]): number | null {
	if (daysOff.size >= 7) return null;
	const closed = new Set(holidays.map((h) => h.day));
	const step = count < 0 ? -1 : 1;
	let left = Math.abs(count);
	let at = from;
	while (left > 0) {
		at += step;
		if (at < MIN_DAY || at > MAX_DAY) return null;
		if (!daysOff.has(fromDay(at).weekday) && !closed.has(at)) left--;
	}
	return at;
}

export const holidayLine = (h: Holiday) => `${isoDate(h.day)} ${h.name}`.trim();

export interface OfficialList {
	id: string;
	label: string;
	/** Who published it and when it was checked. */
	source: string;
	years: string;
	/** YYYY-MM-DD and name. */
	days: string[];
}

/**
 * Copied from the official publications named in `source`. Days that the
 * government moved off a weekend are listed on the day they are observed.
 */
export const OFFICIAL_LISTS: OfficialList[] = [
	{
		id: "in",
		label: "India, central government offices",
		source: "Department of Personnel and Training, memorandum 12/2/2023-JCA of 16 July 2026, Annexure I (offices in Delhi). Eid, Muharram and Id-e-Milad can move with the sighting of the moon.",
		years: "2027",
		days: [
			"2027-01-26 Republic Day",
			"2027-03-10 Id-ul-Fitr",
			"2027-03-23 Holi",
			"2027-03-26 Good Friday",
			"2027-04-15 Ram Navami",
			"2027-04-19 Mahavir Jayanti",
			"2027-05-17 Id-ul-Zuha (Bakrid)",
			"2027-05-20 Buddha Purnima",
			"2027-06-16 Muharram",
			"2027-08-15 Independence Day and Id-e-Milad",
			"2027-08-25 Janmashtami",
			"2027-10-02 Mahatma Gandhi's Birthday",
			"2027-10-09 Dussehra",
			"2027-10-29 Diwali",
			"2027-11-14 Guru Nanak's Birthday",
			"2027-12-25 Christmas Day",
		],
	},
	{
		id: "us",
		label: "United States, federal holidays",
		source: "US Office of Personnel Management, federal holidays 2026 to 2028, on the days they are observed.",
		years: "2026 to 2028",
		days: [
			"2026-01-01 New Year's Day",
			"2026-01-19 Birthday of Martin Luther King, Jr.",
			"2026-02-16 Washington's Birthday",
			"2026-05-25 Memorial Day",
			"2026-06-19 Juneteenth",
			"2026-07-03 Independence Day (observed)",
			"2026-09-07 Labor Day",
			"2026-10-12 Columbus Day",
			"2026-11-11 Veterans Day",
			"2026-11-26 Thanksgiving Day",
			"2026-12-25 Christmas Day",
			"2027-01-01 New Year's Day",
			"2027-01-18 Birthday of Martin Luther King, Jr.",
			"2027-02-15 Washington's Birthday",
			"2027-05-31 Memorial Day",
			"2027-06-18 Juneteenth (observed)",
			"2027-07-05 Independence Day (observed)",
			"2027-09-06 Labor Day",
			"2027-10-11 Columbus Day",
			"2027-11-11 Veterans Day",
			"2027-11-25 Thanksgiving Day",
			"2027-12-24 Christmas Day (observed)",
			"2027-12-31 New Year's Day 2028 (observed)",
			"2028-01-17 Birthday of Martin Luther King, Jr.",
			"2028-02-21 Washington's Birthday",
			"2028-05-29 Memorial Day",
			"2028-06-19 Juneteenth",
			"2028-07-04 Independence Day",
			"2028-09-04 Labor Day",
			"2028-10-09 Columbus Day",
			"2028-11-10 Veterans Day (observed)",
			"2028-11-23 Thanksgiving Day",
			"2028-12-25 Christmas Day",
		],
	},
	{
		id: "ew",
		label: "England and Wales, bank holidays",
		source: "GOV.UK, UK bank holidays, England and Wales, 2026 to 2028, with substitute days.",
		years: "2026 to 2028",
		days: [
			"2026-01-01 New Year's Day",
			"2026-04-03 Good Friday",
			"2026-04-06 Easter Monday",
			"2026-05-04 Early May bank holiday",
			"2026-05-25 Spring bank holiday",
			"2026-08-31 Summer bank holiday",
			"2026-12-25 Christmas Day",
			"2026-12-28 Boxing Day (substitute day)",
			"2027-01-01 New Year's Day",
			"2027-03-26 Good Friday",
			"2027-03-29 Easter Monday",
			"2027-05-03 Early May bank holiday",
			"2027-05-31 Spring bank holiday",
			"2027-08-30 Summer bank holiday",
			"2027-12-27 Christmas Day (substitute day)",
			"2027-12-28 Boxing Day (substitute day)",
			"2028-01-03 New Year's Day (substitute day)",
			"2028-04-14 Good Friday",
			"2028-04-17 Easter Monday",
			"2028-05-01 Early May bank holiday",
			"2028-05-29 Spring bank holiday",
			"2028-08-28 Summer bank holiday",
			"2028-12-25 Christmas Day",
			"2028-12-26 Boxing Day",
		],
	},
];

/**
 * Calendar dates without a time of day. A date is held as the number of days
 * since 1970-01-01, so adding days is plain addition and daylight saving time
 * cannot move a result to the day before. Gregorian rules, years 1 to 9999.
 */

const DAY_MS = 86_400_000;
export const MIN_DAY = -719_162; // 0001-01-01
export const MAX_DAY = 2_932_896; // 9999-12-31

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

export function isLeapYear(year: number): boolean {
	return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number): number {
	return month === 2 ? (isLeapYear(year) ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function toDay(year: number, month: number, day: number): number {
	const date = new Date(0);
	date.setUTCFullYear(year, month - 1, day);
	return Math.round(date.getTime() / DAY_MS);
}

export function fromDay(value: number): { year: number; month: number; day: number; weekday: number } {
	const date = new Date(value * DAY_MS);
	return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), weekday: date.getUTCDay() };
}

/** Reads YYYY-MM-DD, the value of a date input. Null for a date that does not exist. */
export function parseDate(raw: string): number | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
	if (!match) return null;
	const [year, month, day] = match.slice(1).map(Number);
	if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
	return toDay(year, month, day);
}

export function isoDate(value: number): string {
	const { year, month, day } = fromDay(value);
	return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function longDate(value: number): string {
	const { year, month, day, weekday } = fromDay(value);
	return `${WEEKDAYS[weekday]}, ${day} ${MONTHS[month - 1]} ${year}`;
}

/** Same day of the month `months` later; the last day when that month is shorter. */
export function addMonths(value: number, months: number): number {
	const { year, month, day } = fromDay(value);
	const index = year * 12 + (month - 1) + months;
	const nextYear = Math.floor(index / 12);
	const nextMonth = index - nextYear * 12 + 1;
	return toDay(nextYear, nextMonth, Math.min(day, daysInMonth(nextYear, nextMonth)));
}

const isWeekend = (value: number) => [0, 6].includes(fromDay(value).weekday);

/** Steps over Saturdays and Sundays, like WORKDAY in a spreadsheet. */
export function addWeekdays(value: number, count: number): number {
	const step = count < 0 ? -1 : 1;
	let left = Math.abs(count);
	let at = value;
	// Whole weeks move the same weekday; only the rest needs a walk.
	if (!isWeekend(at)) {
		at += step * Math.floor(left / 5) * 7;
		left %= 5;
	}
	while (left > 0) {
		at += step;
		if (!isWeekend(at)) left--;
	}
	return at;
}

export interface DateShift {
	years: number;
	months: number;
	weeks: number;
	days: number;
	/** 1 adds, -1 subtracts. */
	sign: 1 | -1;
	/** Count Monday to Friday only. Uses `days` alone. */
	weekdaysOnly: boolean;
	/** Treat the start date as day 1, so 30 days end on the 30th day. */
	includeStart: boolean;
}

/** Years and months first, then weeks and days, which is the usual order for deadlines. */
export function shiftDate(start: number, shift: DateShift): number {
	if (shift.weekdaysOnly) {
		const count = shift.sign * shift.days;
		if (!shift.includeStart || count === 0) return addWeekdays(start, count);
		// The first weekday on or after (or before) the start is day 1.
		const step = count < 0 ? -1 : 1;
		let first = start;
		while (isWeekend(first)) first += step;
		return addWeekdays(first, count - step);
	}
	const moved = addMonths(start, shift.sign * (shift.years * 12 + shift.months));
	const end = moved + shift.sign * (shift.weeks * 7 + shift.days);
	return shift.includeStart && end !== start ? end - Math.sign(end - start) : end;
}

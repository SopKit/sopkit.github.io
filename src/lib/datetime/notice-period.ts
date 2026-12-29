/** Last day of a notice period and the pay for days that are not worked. */
import { addMonths, fromDay } from "./calendar";

export interface NoticeInput {
	/** Day number on which notice is given. */
	given: number;
	length: number;
	unit: "days" | "months";
	/** True when the day notice is given counts as day 1, false when counting starts the day after. */
	givenDayCounts: boolean;
}

export const MAX_NOTICE = { days: 730, months: 24 } as const;

/**
 * A month of notice ends on the same date of the later month, or on its last day
 * when that date does not exist. If the first day already counts, it ends one day earlier.
 */
export function noticeEnd({ given, length, unit, givenDayCounts }: NoticeInput): number {
	if (unit === "days") return given + length - (givenDayCounts ? 1 : 0);
	const end = addMonths(given, length);
	const sameDate = fromDay(end).day === fromDay(given).day;
	return givenDayCounts && sameDate ? end - 1 : end;
}

export const noticeStart = (n: NoticeInput) => n.given + (n.givenDayCounts ? 0 : 1);

export type DayRate = "30" | "26" | "365";

/** One day of pay from a monthly amount. */
export function dayPay(monthly: number, rate: DayRate): number {
	return rate === "365" ? (monthly * 12) / 365 : monthly / Number(rate);
}

/** The Friday before a Saturday or Sunday; the day itself otherwise. */
export function weekdayOnOrBefore(day: number): number {
	const { weekday } = fromDay(day);
	return weekday === 6 ? day - 1 : weekday === 0 ? day - 2 : day;
}

/** Week numbers: ISO 8601 (Monday, first Thursday) and the US way (Sunday, 1 January is always in week 1). */
import { fromDay, toDay } from "./calendar";

/** 1 is Monday, 7 is Sunday. */
export const isoWeekday = (day: number) => fromDay(day).weekday || 7;

export interface IsoWeek {
	year: number;
	week: number;
	monday: number;
}

export function isoWeek(day: number): IsoWeek {
	const monday = day - isoWeekday(day) + 1;
	// The week belongs to the year that holds its Thursday.
	const { year } = fromDay(monday + 3);
	return { year, week: Math.floor((monday + 3 - toDay(year, 1, 1)) / 7) + 1, monday };
}

/** 52, or 53 in a year whose 1 January or 31 December is a Thursday. 28 December is always in the last week. */
export const weeksInYear = (year: number) => isoWeek(toDay(year, 12, 28)).week;

/** Monday of an ISO week. 4 January is always in week 1. */
export function mondayOf(year: number, week: number): number {
	const jan4 = toDay(year, 1, 4);
	return jan4 - isoWeekday(jan4) + 1 + (week - 1) * 7;
}

/** As WEEKNUM counts by default: weeks start on Sunday and 1 January is in week 1. */
export function usWeek(day: number): number {
	const jan1 = toDay(fromDay(day).year, 1, 1);
	return Math.floor((day - jan1 + fromDay(jan1).weekday) / 7) + 1;
}

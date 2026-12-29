/**
 * The gap between two calendar dates in years, months and days. Dates are day
 * numbers (see calendar.ts), so clock changes and time zones play no part.
 */
import { addMonths, fromDay, isLeapYear } from "./calendar";

/** Which day stands in for 29 February in a year that has none. */
export type LeapRule = "feb28" | "mar1";

export interface DateGap {
	years: number;
	months: number;
	days: number;
}

/**
 * The same day of the month `months` later. A month that is too short uses its
 * last day; from 29 February, the rule may ask for 1 March instead.
 */
export function monthlyDate(start: number, months: number, rule: LeapRule = "feb28"): number {
	const at = addMonths(start, months);
	if (rule === "feb28") return at;
	const from = fromDay(start);
	const to = fromDay(at);
	return from.month === 2 && from.day === 29 && to.month === 2 && !isLeapYear(to.year) ? at + 1 : at;
}

/** Whole months first, then the days left over. `to` must not be before `from`. */
export function calendarGap(from: number, to: number, rule: LeapRule = "feb28"): DateGap {
	const a = fromDay(from);
	const b = fromDay(to);
	let months = (b.year - a.year) * 12 + b.month - a.month;
	while (months > 0 && monthlyDate(from, months, rule) > to) months--;
	return { years: Math.floor(months / 12), months: months % 12, days: to - monthlyDate(from, months, rule) };
}

export const countText = (n: number, unit: string) => `${n.toLocaleString("en-US")} ${unit}${n === 1 ? "" : "s"}`;

/** "2 years, 1 month, 3 days", without the empty parts. */
export function gapText({ years, months, days }: DateGap): string {
	return [years && countText(years, "year"), months && countText(months, "month"), days && countText(days, "day")].filter(Boolean).join(", ") || "0 days";
}

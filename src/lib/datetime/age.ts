/** Age on a date, birthdays and the days on which an age is reached. */
import { fromDay, toDay } from "./calendar";
import { calendarGap, monthlyDate, type DateGap, type LeapRule } from "./date-gap";

export interface Age extends DateGap {
	totalMonths: number;
	totalDays: number;
	/** Day number of the next birthday, or of today's. */
	nextBirthday: number;
	daysToBirthday: number;
	/** The age reached on that birthday. */
	turning: number;
}

export const isLeapDay = (day: number) => fromDay(day).month === 2 && fromDay(day).day === 29;

/** Null when `on` is before the birth. */
export function ageOn(birth: number, on: number, rule: LeapRule = "mar1"): Age | null {
	if (on < birth) return null;
	const gap = calendarGap(birth, on, rule);
	const today = gap.months === 0 && gap.days === 0;
	const turning = today ? gap.years : gap.years + 1;
	const nextBirthday = monthlyDate(birth, turning * 12, rule);
	return { ...gap, totalMonths: gap.years * 12 + gap.months, totalDays: on - birth, nextBirthday, daysToBirthday: nextBirthday - on, turning };
}

export const birthday = (birth: number, age: number, rule: LeapRule = "mar1") => monthlyDate(birth, age * 12, rule);

const SIGNS = [
	["Capricorn", 1, 19],
	["Aquarius", 2, 18],
	["Pisces", 3, 20],
	["Aries", 4, 19],
	["Taurus", 5, 20],
	["Gemini", 6, 20],
	["Cancer", 7, 22],
	["Leo", 8, 22],
	["Virgo", 9, 22],
	["Libra", 10, 22],
	["Scorpio", 11, 21],
	["Sagittarius", 12, 21],
	["Capricorn", 12, 31],
] as const;

/** Sun sign by the dates usually printed. The exact change moves by a day from year to year. */
export function sunSign(day: number): string {
	const { month, day: date } = fromDay(day);
	return SIGNS.find(([, m, last]) => month < m || (month === m && date <= last))![0];
}

const ANIMALS = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];

/**
 * Animal of the Chinese year, which starts between 21 January and 20 February
 * and not on 1 January. Taken from the browser's Chinese calendar; null when
 * it has none.
 */
export function chineseAnimal(day: number): string | null {
	try {
		const format = new Intl.DateTimeFormat("en-u-ca-chinese", { year: "numeric", timeZone: "UTC" });
		const part = format.formatToParts(new Date(day * 86_400_000 + 43_200_000)).find((p) => (p.type as string) === "relatedYear");
		const year = Number(part?.value);
		return Number.isInteger(year) ? ANIMALS[(((year - 4) % 12) + 12) % 12] : null;
	} catch {
		return null;
	}
}

export const localToday = (now = new Date()) => toDay(now.getFullYear(), now.getMonth() + 1, now.getDate());

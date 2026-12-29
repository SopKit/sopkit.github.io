/**
 * The gap between two moments in calendar units, on this device's time zone.
 * Years, months and days follow the calendar (31 January plus one month is the
 * last day of February); hours and smaller are real elapsed time.
 */

export interface Gap {
	/** -1 when `to` is before `from`. */
	sign: 1 | 0 | -1;
	years: number;
	months: number;
	days: number;
	hours: number;
	minutes: number;
	seconds: number;
}

/** Local date moved by whole months and days, keeping the clock time. */
function shiftLocal(date: Date, months: number, days: number): Date {
	const first = new Date(date);
	first.setDate(1);
	first.setMonth(first.getMonth() + months);
	const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
	first.setDate(Math.min(date.getDate(), lastDay) + days);
	return first;
}

/** Largest n for which move(n) is not after the end. The guess is off by one at most. */
function fit(guess: number, end: number, move: (n: number) => Date): number {
	let n = Math.max(0, guess);
	while (n > 0 && move(n).getTime() > end) n--;
	while (move(n + 1).getTime() <= end) n++;
	return n;
}

export function gapBetween(from: Date, to: Date, options: { months?: boolean } = {}): Gap {
	const useMonths = options.months ?? true;
	const [a, b] = from.getTime() <= to.getTime() ? [from, to] : [to, from];
	const end = b.getTime();
	const months = useMonths ? fit((b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(), end, (n) => shiftLocal(a, n, 0)) : 0;
	const base = shiftLocal(a, months, 0).getTime();
	const days = fit(Math.floor((end - base) / 86_400_000) - 1, end, (n) => shiftLocal(a, months, n));
	const rest = Math.floor((end - shiftLocal(a, months, days).getTime()) / 1000);
	return {
		sign: to.getTime() === from.getTime() ? 0 : to.getTime() > from.getTime() ? 1 : -1,
		years: Math.floor(months / 12),
		months: months % 12,
		days,
		hours: Math.floor(rest / 3600),
		minutes: Math.floor(rest / 60) % 60,
		seconds: rest % 60,
	};
}

export type RelativeUnit = "year" | "month" | "week" | "day" | "hour" | "minute" | "second";

/**
 * The gap in one unit: the largest that fits, rounded to the nearest whole one.
 * A rounded value that fills the next unit moves up, so 23 h 59 min is 1 day
 * and never 24 hours.
 */
export function relativeUnit(gap: Gap): { value: number; unit: RelativeUnit } {
	const { years, months, days, hours, minutes, seconds } = gap;
	const pick = (): [number, RelativeUnit] => {
		if (years) return [years + (months >= 6 ? 1 : 0), "year"];
		if (months) {
			const n = months + (days >= 15 ? 1 : 0);
			return n === 12 ? [1, "year"] : [n, "month"];
		}
		const exactDays = days + hours / 24;
		if (days) {
			const n = Math.round(exactDays);
			return n >= 7 ? [Math.round(exactDays / 7), "week"] : [n, "day"];
		}
		if (hours) {
			const n = hours + (minutes >= 30 ? 1 : 0);
			return n === 24 ? [1, "day"] : [n, "hour"];
		}
		if (minutes) {
			const n = minutes + (seconds >= 30 ? 1 : 0);
			return n === 60 ? [1, "hour"] : [n, "minute"];
		}
		return [seconds, "second"];
	};
	const [value, unit] = pick();
	return { value: gap.sign < 0 ? -value : value, unit };
}

export function relativePhrase(gap: Gap, locale = "en", style: "long" | "short" | "narrow" = "long"): string {
	const { value, unit } = relativeUnit(gap);
	if (value === 0 && locale === "en") return "just now";
	// -0 keeps "0 seconds ago" for a moment that has only just passed.
	return new Intl.RelativeTimeFormat(locale, { numeric: "always", style }).format(value === 0 && gap.sign < 0 ? -0 : value, unit);
}

/** Every non-zero part: "1 year, 2 months, 3 days, 4 hours". */
export function gapWords(gap: Gap): string {
	const parts = (["years", "months", "days", "hours", "minutes", "seconds"] as const)
		.filter((unit) => gap[unit] > 0)
		.map((unit) => `${gap[unit].toLocaleString("en-US")} ${gap[unit] === 1 ? unit.slice(0, -1) : unit}`);
	return parts.join(", ") || "0 seconds";
}

/** Midnights between two moments on the local calendar: 1 is tomorrow, even if it is ten minutes away. */
export function calendarDays(from: Date, to: Date): number {
	const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
	return Math.round((day(to) - day(from)) / 86_400_000);
}

export function dayWord(days: number): string {
	if (days === 0) return "today";
	if (days === 1) return "tomorrow";
	if (days === -1) return "yesterday";
	return days > 0 ? `${days.toLocaleString("en-US")} days from today` : `${(-days).toLocaleString("en-US")} days before today`;
}

/** YYYY-MM-DDTHH:MM on this device's clock, the format of a datetime-local input. */
export function localInputValue(date: Date): string {
	const two = (n: number) => String(n).padStart(2, "0");
	return `${String(date.getFullYear()).padStart(4, "0")}-${two(date.getMonth() + 1)}-${two(date.getDate())}T${two(date.getHours())}:${two(date.getMinutes())}`;
}

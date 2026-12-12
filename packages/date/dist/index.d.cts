/**
 * SopKit Date Utilities
 * Zero-dependency date arithmetic, deterministic formatting (no Intl
 * locale surprises), relative time, and business-day helpers.
 * All operations use local time unless stated otherwise.
 * Link: https://sopkit.space/packages/date/
 */
/** Anything {@link toDate} can convert into a Date. */
type DateInput = Date | string | number;
/** Options accepted by {@link relativeTime}. */
interface RelativeTimeOptions {
    /** Reference point to compare against. Defaults to now. */
    from?: DateInput;
}
/**
 * Converts a Date, ISO string, or epoch-millisecond number into a Date.
 * Throws a RangeError for invalid input instead of returning Invalid Date.
 */
declare function toDate(input: DateInput): Date;
/** Returns a new Date `days` calendar days after `input` (negative = before). */
declare function addDays(input: DateInput, days: number): Date;
/**
 * Returns a new Date `months` calendar months after `input`.
 * The day is clamped to the last day of the target month
 * (e.g. Jan 31 + 1 month = Feb 28/29).
 */
declare function addMonths(input: DateInput, months: number): Date;
/** Returns a new Date `years` calendar years after `input` (Feb 29 clamps to Feb 28). */
declare function addYears(input: DateInput, years: number): Date;
/**
 * Whole calendar days from `a` to `b` (positive when `b` is later).
 * Time-of-day is ignored, so DST transitions do not skew the result.
 */
declare function diffDays(a: DateInput, b: DateInput): number;
/** Returns midnight (local time) at the start of the given day. */
declare function startOfDay(input: DateInput): Date;
/** True when both inputs fall on the same local calendar day. */
declare function isSameDay(a: DateInput, b: DateInput): boolean;
/** True when the date falls on a Saturday or Sunday (local time). */
declare function isWeekend(input: DateInput): boolean;
/**
 * Adds `days` business days (Mon–Fri), skipping weekends.
 * Negative values move backwards. Adding 0 returns the input unchanged,
 * even on a weekend.
 */
declare function addBusinessDays(input: DateInput, days: number): Date;
/**
 * Number of business days (Mon–Fri) in the half-open range [a, b).
 * Negative when `b` is before `a`.
 */
declare function businessDaysBetween(a: DateInput, b: DateInput): number;
/**
 * Formats a date with a deterministic token pattern — no Intl, so the
 * output is identical in every runtime and locale.
 *
 * Tokens: YYYY YY MMMM MMM MM M DD D dddd ddd HH H hh h mm ss A a
 * Wrap literal text in [square brackets] to escape it.
 *
 * @example
 * formatDate("2026-12-12T15:04:05", "DD MMM YYYY, hh:mm A");
 * // "12 Dec 2026, 03:04 PM"
 */
declare function formatDate(input: DateInput, pattern?: string): string;
/**
 * Human relative time in fixed English: "just now", "5 minutes ago",
 * "in 3 days", "2 months ago". Deterministic — no Intl involved.
 */
declare function relativeTime(input: DateInput, options?: RelativeTimeOptions): string;

export { type DateInput, type RelativeTimeOptions, addBusinessDays, addDays, addMonths, addYears, businessDaysBetween, diffDays, formatDate, isSameDay, isWeekend, relativeTime, startOfDay, toDate };

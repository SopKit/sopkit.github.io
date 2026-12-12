/**
 * SopKit Date Utilities
 * Zero-dependency date arithmetic, deterministic formatting (no Intl
 * locale surprises), relative time, and business-day helpers.
 * All operations use local time unless stated otherwise.
 * Link: https://sopkit.space/packages/date/
 */

/** Anything {@link toDate} can convert into a Date. */
export type DateInput = Date | string | number;

/** Options accepted by {@link relativeTime}. */
export interface RelativeTimeOptions {
  /** Reference point to compare against. Defaults to now. */
  from?: DateInput;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_SHORT = DAYS.map((d) => d.slice(0, 3));

/**
 * Converts a Date, ISO string, or epoch-millisecond number into a Date.
 * Throws a RangeError for invalid input instead of returning Invalid Date.
 */
export function toDate(input: DateInput): Date {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid date input: ${String(input)}`);
  }
  return date;
}

/** Returns a new Date `days` calendar days after `input` (negative = before). */
export function addDays(input: DateInput, days: number): Date {
  const date = toDate(input);
  date.setDate(date.getDate() + days);
  return date;
}

/**
 * Returns a new Date `months` calendar months after `input`.
 * The day is clamped to the last day of the target month
 * (e.g. Jan 31 + 1 month = Feb 28/29).
 */
export function addMonths(input: DateInput, months: number): Date {
  const date = toDate(input);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, lastDay));
  return date;
}

/** Returns a new Date `years` calendar years after `input` (Feb 29 clamps to Feb 28). */
export function addYears(input: DateInput, years: number): Date {
  return addMonths(input, years * 12);
}

/**
 * Whole calendar days from `a` to `b` (positive when `b` is later).
 * Time-of-day is ignored, so DST transitions do not skew the result.
 */
export function diffDays(a: DateInput, b: DateInput): number {
  const start = startOfDay(a).getTime();
  const end = startOfDay(b).getTime();
  return Math.round((end - start) / 86_400_000);
}

/** Returns midnight (local time) at the start of the given day. */
export function startOfDay(input: DateInput): Date {
  const date = toDate(input);
  date.setHours(0, 0, 0, 0);
  return date;
}

/** True when both inputs fall on the same local calendar day. */
export function isSameDay(a: DateInput, b: DateInput): boolean {
  return diffDays(a, b) === 0;
}

/** True when the date falls on a Saturday or Sunday (local time). */
export function isWeekend(input: DateInput): boolean {
  const day = toDate(input).getDay();
  return day === 0 || day === 6;
}

/**
 * Adds `days` business days (Mon–Fri), skipping weekends.
 * Negative values move backwards. Adding 0 returns the input unchanged,
 * even on a weekend.
 */
export function addBusinessDays(input: DateInput, days: number): Date {
  let date = toDate(input);
  const step = days < 0 ? -1 : 1;
  let remaining = Math.abs(days);
  while (remaining > 0) {
    date = addDays(date, step);
    if (!isWeekend(date)) remaining--;
  }
  return date;
}

/**
 * Number of business days (Mon–Fri) in the half-open range [a, b).
 * Negative when `b` is before `a`.
 */
export function businessDaysBetween(a: DateInput, b: DateInput): number {
  const total = diffDays(a, b);
  if (total === 0) return 0;
  const sign = total < 0 ? -1 : 1;
  let count = 0;
  let cursor = startOfDay(a);
  for (let i = 0; i < Math.abs(total); i++) {
    if (!isWeekend(cursor)) count++;
    cursor = addDays(cursor, sign);
  }
  return count * sign;
}

function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}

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
export function formatDate(input: DateInput, pattern = "YYYY-MM-DD"): string {
  const date = toDate(input);
  const hours24 = date.getHours();
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const tokens: Record<string, string> = {
    YYYY: pad(date.getFullYear(), 4),
    YY: pad(date.getFullYear() % 100),
    MMMM: MONTHS[date.getMonth()],
    MMM: MONTHS_SHORT[date.getMonth()],
    MM: pad(date.getMonth() + 1),
    M: String(date.getMonth() + 1),
    DD: pad(date.getDate()),
    D: String(date.getDate()),
    dddd: DAYS[date.getDay()],
    ddd: DAYS_SHORT[date.getDay()],
    HH: pad(hours24),
    H: String(hours24),
    hh: pad(hours12),
    h: String(hours12),
    mm: pad(date.getMinutes()),
    ss: pad(date.getSeconds()),
    A: hours24 < 12 ? "AM" : "PM",
    a: hours24 < 12 ? "am" : "pm",
  };
  return pattern.replace(
    /\[([^\]]*)\]|YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|HH|H|hh|h|mm|ss|A|a/g,
    (match, literal: string | undefined) => literal ?? tokens[match] ?? match,
  );
}

/**
 * Human relative time in fixed English: "just now", "5 minutes ago",
 * "in 3 days", "2 months ago". Deterministic — no Intl involved.
 */
export function relativeTime(input: DateInput, options: RelativeTimeOptions = {}): string {
  const target = toDate(input).getTime();
  const from = options.from !== undefined ? toDate(options.from).getTime() : Date.now();
  const diffSeconds = Math.round((target - from) / 1000);
  const abs = Math.abs(diffSeconds);
  if (abs < 5) return "just now";

  const units: Array<[limit: number, divisor: number, name: string]> = [
    [60, 1, "second"],
    [3600, 60, "minute"],
    [86_400, 3600, "hour"],
    [2_592_000, 86_400, "day"],
    [31_536_000, 2_592_000, "month"],
    [Number.POSITIVE_INFINITY, 31_536_000, "year"],
  ];
  for (const [limit, divisor, name] of units) {
    if (abs < limit) {
      const value = Math.max(1, Math.round(abs / divisor));
      const label = `${value} ${name}${value === 1 ? "" : "s"}`;
      return diffSeconds < 0 ? `${label} ago` : `in ${label}`;
    }
  }
  return "just now"; // unreachable; satisfies the type checker
}

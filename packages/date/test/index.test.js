import test from "node:test";
import assert from "node:assert/strict";
import {
  toDate, addDays, addMonths, addYears, diffDays, startOfDay,
  isSameDay, isWeekend, addBusinessDays, businessDaysBetween,
  formatDate, relativeTime,
} from "../dist/index.js";

test("date toDate - accepts Date/string/number, rejects invalid", () => {
  assert.equal(toDate("2026-12-12T00:00:00").getFullYear(), 2026);
  assert.equal(toDate(0).getTime(), 0);
  assert.throws(() => toDate("not-a-date"), RangeError);
});

test("date arithmetic - days, months with clamping, years", () => {
  assert.equal(formatDate(addDays("2026-01-31T12:00:00", 1), "YYYY-MM-DD"), "2026-02-01");
  assert.equal(formatDate(addDays("2026-03-01T12:00:00", -1), "YYYY-MM-DD"), "2026-02-28");
  assert.equal(formatDate(addMonths("2026-01-31T12:00:00", 1), "YYYY-MM-DD"), "2026-02-28");
  assert.equal(formatDate(addMonths("2024-01-31T12:00:00", 1), "YYYY-MM-DD"), "2024-02-29");
  assert.equal(formatDate(addYears("2024-02-29T12:00:00", 1), "YYYY-MM-DD"), "2025-02-28");
});

test("date diff and same-day ignore time of day", () => {
  assert.equal(diffDays("2026-12-01T23:59:00", "2026-12-12T00:01:00"), 11);
  assert.equal(diffDays("2026-12-12", "2026-12-01"), -11);
  assert.equal(isSameDay("2026-12-12T00:01:00", "2026-12-12T23:59:00"), true);
  assert.equal(startOfDay("2026-12-12T15:30:00").getHours(), 0);
});

test("date business days skip weekends", () => {
  // 2026-12-11 is a Friday; +1 business day lands Monday 2026-12-14.
  assert.equal(isWeekend("2026-12-12T12:00:00"), true); // Saturday
  assert.equal(formatDate(addBusinessDays("2026-12-11T12:00:00", 1), "YYYY-MM-DD"), "2026-12-14");
  assert.equal(formatDate(addBusinessDays("2026-12-14T12:00:00", -1), "YYYY-MM-DD"), "2026-12-11");
  assert.equal(businessDaysBetween("2026-12-07T12:00:00", "2026-12-14T12:00:00"), 5);
  assert.equal(businessDaysBetween("2026-12-14T12:00:00", "2026-12-07T12:00:00"), -5);
});

test("date formatDate tokens and literals", () => {
  const d = "2026-12-12T15:04:05";
  assert.equal(formatDate(d, "DD MMM YYYY, hh:mm A"), "12 Dec 2026, 03:04 PM");
  assert.equal(formatDate(d, "dddd, MMMM D, YYYY"), "Saturday, December 12, 2026");
  assert.equal(formatDate(d, "[Year] YYYY"), "Year 2026");
  assert.equal(formatDate("2026-01-05T00:00:00", "h:mm a"), "12:00 am");
});

test("date relativeTime is deterministic", () => {
  const from = "2026-12-12T12:00:00";
  assert.equal(relativeTime(from, { from }), "just now");
  assert.equal(relativeTime("2026-12-12T11:55:00", { from }), "5 minutes ago");
  assert.equal(relativeTime("2026-12-13T12:00:00", { from }), "in 1 day");
  assert.equal(relativeTime("2026-10-12T12:00:00", { from }), "2 months ago");
  assert.equal(relativeTime("2024-12-12T12:00:00", { from }), "2 years ago");
});

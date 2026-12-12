"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  addBusinessDays: () => addBusinessDays,
  addDays: () => addDays,
  addMonths: () => addMonths,
  addYears: () => addYears,
  businessDaysBetween: () => businessDaysBetween,
  diffDays: () => diffDays,
  formatDate: () => formatDate,
  isSameDay: () => isSameDay,
  isWeekend: () => isWeekend,
  relativeTime: () => relativeTime,
  startOfDay: () => startOfDay,
  toDate: () => toDate
});
module.exports = __toCommonJS(index_exports);
var MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));
var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var DAYS_SHORT = DAYS.map((d) => d.slice(0, 3));
function toDate(input) {
  const date = input instanceof Date ? new Date(input.getTime()) : new Date(input);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid date input: ${String(input)}`);
  }
  return date;
}
function addDays(input, days) {
  const date = toDate(input);
  date.setDate(date.getDate() + days);
  return date;
}
function addMonths(input, months) {
  const date = toDate(input);
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, lastDay));
  return date;
}
function addYears(input, years) {
  return addMonths(input, years * 12);
}
function diffDays(a, b) {
  const start = startOfDay(a).getTime();
  const end = startOfDay(b).getTime();
  return Math.round((end - start) / 864e5);
}
function startOfDay(input) {
  const date = toDate(input);
  date.setHours(0, 0, 0, 0);
  return date;
}
function isSameDay(a, b) {
  return diffDays(a, b) === 0;
}
function isWeekend(input) {
  const day = toDate(input).getDay();
  return day === 0 || day === 6;
}
function addBusinessDays(input, days) {
  let date = toDate(input);
  const step = days < 0 ? -1 : 1;
  let remaining = Math.abs(days);
  while (remaining > 0) {
    date = addDays(date, step);
    if (!isWeekend(date)) remaining--;
  }
  return date;
}
function businessDaysBetween(a, b) {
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
function pad(value, length = 2) {
  return String(value).padStart(length, "0");
}
function formatDate(input, pattern = "YYYY-MM-DD") {
  const date = toDate(input);
  const hours24 = date.getHours();
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const tokens = {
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
    a: hours24 < 12 ? "am" : "pm"
  };
  return pattern.replace(
    /\[([^\]]*)\]|YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|HH|H|hh|h|mm|ss|A|a/g,
    (match, literal) => literal ?? tokens[match] ?? match
  );
}
function relativeTime(input, options = {}) {
  const target = toDate(input).getTime();
  const from = options.from !== void 0 ? toDate(options.from).getTime() : Date.now();
  const diffSeconds = Math.round((target - from) / 1e3);
  const abs = Math.abs(diffSeconds);
  if (abs < 5) return "just now";
  const units = [
    [60, 1, "second"],
    [3600, 60, "minute"],
    [86400, 3600, "hour"],
    [2592e3, 86400, "day"],
    [31536e3, 2592e3, "month"],
    [Number.POSITIVE_INFINITY, 31536e3, "year"]
  ];
  for (const [limit, divisor, name] of units) {
    if (abs < limit) {
      const value = Math.max(1, Math.round(abs / divisor));
      const label = `${value} ${name}${value === 1 ? "" : "s"}`;
      return diffSeconds < 0 ? `${label} ago` : `in ${label}`;
    }
  }
  return "just now";
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  addBusinessDays,
  addDays,
  addMonths,
  addYears,
  businessDaysBetween,
  diffDays,
  formatDate,
  isSameDay,
  isWeekend,
  relativeTime,
  startOfDay,
  toDate
});
//# sourceMappingURL=index.cjs.map
import type { ManualToolContent } from "../../tool-manual-content";

// Written from IsoDateFormatter.tsx and src/lib/datetime/iso8601.ts. Checked in tests/unit/iso-8601-formatter.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste a date, a time or a Unix timestamp and get it back in ISO 8601 and nine related forms, each with its own copy button. 15 April 2026 at noon in universal time is 2026-04-15T12:00:00Z.

## Reading an ISO 8601 date

- 2026-04-15 is the date, always year, month, day.
- T separates the date from the time.
- 12:00:00 is the time on a 24-hour clock.
- Z means UTC. A time in India ends with +05:30 instead, and one in New York with -04:00 or -05:00 depending on the season.

Because the largest unit comes first, sorting such dates as plain text also sorts them by time. That only holds when they all use the same offset, which is a good reason to store UTC.

## One moment, ten spellings

With the time zone set to Asia/Kolkata, the timestamp 1776254400 produces:

- 2026-04-15T12:00:00Z in UTC
- 2026-04-15T17:30:00+05:30 with the local offset
- 20260415T120000Z in the basic format, without characters that file systems dislike
- 2026-W16-3, the Wednesday of ISO week 16
- 2026-105, the 105th day of the year
- Wed, 15 Apr 2026 17:30:00 +0530 for email headers and RSS

The remaining rows are the plain date, the HTTP date, and Unix time in seconds and milliseconds.

## Dates it refuses

JavaScript's own date reader accepts 2026-02-30 in Chrome and quietly turns it into 2 March. This page checks the calendar first and tells you that February 2026 has 28 days. It also refuses 03/04/2026, since that is 4 March in the United States and 3 April in most other countries. Write such dates with the year first.

## Times without a zone

2026-04-15T12:00:00 with nothing after it does not say where it is noon. The page reads it in the zone you pick under Time zone and prints how it was read. On the night the clocks go back, a time such as 01:30 happens twice in New York; you get the first one, and the page says so. A time skipped in spring gives an error.

The week date can surprise you around New Year. 1 January 2005 belongs to 2004-W53, because an ISO week belongs to the year that holds its Thursday.`,
	features: [
		"Reads ISO 8601, year-first dates, RFC 2822 text, HTTP dates and Unix time in seconds or milliseconds",
		"Ten output formats with a copy button for each, and one to copy them all",
		"Seventeen time zones plus your own, with the offset for that date",
		"Rejects dates that do not exist and dates with slashes that could be read two ways",
		"States how the input was read, so a wrong zone is easy to notice",
		"A button that fills in the current time to the millisecond",
	],
	howToUse: {
		name: "How to convert a date to ISO 8601",
		steps: [
			{ name: "Enter the date", text: "Type or paste it into Date, time or Unix timestamp, or press Use the time now." },
			{ name: "Choose the zone", text: "Set Time zone. It applies to input without an offset, and to the local formats in the list." },
			{ name: "Check the reading", text: "Read the line that starts with Read as." },
			{ name: "Copy a format", text: "Press Copy on the row you need." },
		],
	},
	faqs: [
		{ question: "What does the Z at the end of a date mean?", answer: "It stands for a UTC offset of zero. 2026-04-15T12:00:00Z and 2026-04-15T12:00:00+00:00 are the same moment." },
		{ question: "Is ISO 8601 the same as RFC 3339?", answer: "RFC 3339 is a stricter profile of it for the internet. The two UTC and offset rows here are valid in both, while week dates and the basic format are ISO 8601 only." },
		{ question: "Do I need the T, or can I use a space?", answer: "ISO 8601 uses T. RFC 3339 allows a space for readability, and databases often print one. This page accepts both and writes T." },
		{ question: "How do I tell seconds from milliseconds in a Unix timestamp?", answer: "Current timestamps have 10 digits in seconds and 13 in milliseconds. The page makes that choice for you and says which it used." },
		{ question: "Why is my date one day off after conversion?", answer: "A date without a time is midnight in some zone, and in UTC that may still be the day before. Midnight on 15 April in India is 18:30 on 14 April in UTC." },
	],
	seoDescription: "Convert a date or Unix timestamp to ISO 8601, RFC 2822, HTTP date, week date and more, in UTC or a chosen time zone. Impossible dates are rejected.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert a Unix timestamp to a date, or a date to a timestamp. 1767225600 is Thursday, 1 January 2026, 00:00:00 UTC, and the result shows the same moment in ISO 8601, RFC 2822, as an HTTP date and in the time zone you choose.

## Seconds, milliseconds or longer?

The number of digits tells the unit for any date near today:

- 10 digits: seconds, used by Linux, PHP, Python and most databases
- 13 digits: milliseconds, used by JavaScript and Java
- 16 digits: microseconds, used by PostgreSQL and many logs
- 19 digits: nanoseconds, used by Go and by tracing tools

Detect applies this rule. For dates long ago the count is shorter, so set the unit under Numbers are if a year such as 1970 appears by surprise. That year nearly always means that seconds were read as milliseconds.

## Dates in, numbers out

Type 2026-01-01 or 2026-01-01T05:30:00+05:30 and you get the timestamp. A date without a time zone is read in the zone selected under Time zone. This matters: midnight on 1 January 2026 in Kolkata is 1767205800, which is 19,800 seconds earlier than midnight in UTC.

Dates that do not exist, such as 30 February, are refused. Many programs move them silently to 2 March.

## Several values

Enter one on each line. A column copied from a log or a database comes back in the same order.

## Things that surprise people

A timestamp has no time zone. It counts seconds since 1 January 1970 in UTC and is the same number everywhere. Only its display changes. Leap seconds are not counted, so every day has exactly 86,400 seconds. Systems that store the count as a signed 32-bit number run out on 19 January 2038 at 03:14:07 UTC.`,
	features: [
		"Finds out by itself whether a number is in seconds, milliseconds, microseconds or nanoseconds",
		"Works in both directions and for several lines",
		"Shows ISO 8601, RFC 2822, HTTP date, week date and day of the year",
		"Eight time zones with the correct daylight saving time",
		"Refuses dates that do not exist",
	],
	howToUse: {
		name: "How to convert a timestamp",
		steps: [
			{ name: "Enter the value", text: "Type a number or a date into Input, one on each line for several." },
			{ name: "Check the unit", text: "Leave Numbers are on Detect, or choose the unit for very old dates." },
			{ name: "Choose the zone", text: "Set Time zone for the local time in the result." },
			{ name: "Run it", text: "Press Run and copy the line you need." },
		],
	},
	faqs: [
		{ question: "What is a Unix timestamp?", answer: "The number of seconds since 1 January 1970, 00:00:00 UTC. It is also called epoch time." },
		{ question: "Why do I get a date in January 1970?", answer: "The value was in seconds and was read as milliseconds. Set Numbers are to Seconds." },
		{ question: "How do I get the current timestamp?", answer: "In a browser console, Math.floor(Date.now() / 1000). In a Linux shell, date +%s." },
		{ question: "How do I convert a timestamp in Excel?", answer: "Divide by 86400, add DATE(1970,1,1) and format the cell as a date. For India, add 5.5/24 as well." },
		{ question: "Are negative timestamps valid?", answer: "Yes. They stand for moments before 1970." },
	],
	seoDescription: "Convert Unix timestamps to dates and back. Detects seconds, milliseconds, microseconds and nanoseconds, with time zones, ISO 8601 and RFC 2822.",
};

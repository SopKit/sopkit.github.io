import type { ManualToolContent } from "../../tool-manual-content";

// Written from RelativeTimeCalculator.tsx. Checked in tests/unit/relative-time.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Pick a date and time, past or future, and see how long ago it was or how far away it is: "3 days ago", "in 2 weeks", "1 year ago". Below the phrase you get the exact gap down to the second, and the same span as days, hours and minutes.

## A phrase and an exact figure

The short phrase uses one unit and rounds it. 1 year and 8 months ago reads "2 years ago", and 21 hours 31 minutes reads "22 hours ago". When a rounded number fills the next unit, that unit is used, so 23 hours 59 minutes becomes "1 day ago".

Rounding is fine for a comment thread and wrong for a warranty claim. For that, use the line that starts with Exactly. Between 10:00 on 29 February 2024 and 12:05 on 15 April 2026 it says 2 years, 1 month, 17 days, 2 hours, 5 minutes.

## Yesterday is not always 24 hours ago

At ten past midnight, something that happened at ten to twelve was yesterday, yet only 20 minutes have passed. The reverse also trips people up: 26 hours after 11 pm on Monday is Wednesday, not tomorrow. For this reason the phrase counts hours, and a separate row, On the calendar, counts dates.

## Comparing two dates

By default the comparison is with the present and updates every second. Fill in Compare with to use another moment, for example to check how old a file was when a report was written. The result then says "earlier" or "later" in place of the today, tomorrow and yesterday wording.

## Other languages

The phrase can be written in ten languages, including Hindi, Spanish, Arabic and Japanese. The wording comes from your browser's own language data, the same source a web app gets through Intl.RelativeTimeFormat. Developers can use this to preview strings: 3 days ago is "hace 3 días" in Spanish. The shorter styles differ a lot between languages, and some browsers abbreviate them in slightly different ways.

Years and months follow the calendar. One month after 31 January is the last day of February, and no month is assumed to have 30 days.`,
	features: [
		"Phrases such as 3 days ago or in 2 weeks for any past or future date",
		"Exact gap in years, months, days, hours, minutes and seconds",
		"Calendar wording for today, yesterday and tomorrow kept apart from elapsed hours",
		"Comparison with now, updated each second, or with a second date",
		"Ten languages in long, short and shortest form",
	],
	howToUse: {
		name: "How to find out how long ago a date was",
		steps: [
			{ name: "Enter the date", text: "Fill in Date and time, or press a quick date such as 30 days ago." },
			{ name: "Pick what to compare with", text: "Leave Compare with empty for now, or choose another date." },
			{ name: "Set the wording", text: "Change Language and Length if you need the phrase for an app or a message." },
			{ name: "Read or copy it", text: "Copy takes the phrase. The line under it has the exact gap." },
		],
	},
	faqs: [
		{ question: "How long ago was a certain date?", answer: "Enter it under Date and time. The phrase gives the rounded answer and the Exactly line gives years, months, days and the time." },
		{ question: "Why does it say 1 day ago when it was 23 hours?", answer: "From 23 hours 30 minutes the hours round to 24, which is a full day. The exact gap is shown below the phrase." },
		{ question: "Does it work for dates in the future?", answer: "Yes. Future dates read as \"in 3 weeks\" or \"in 2 months\"." },
		{ question: "How many days is that?", answer: "Look at In days, which shows the whole span in days with two decimals." },
		{ question: "Does it use my time zone?", answer: "Yes, both dates are read in the time zone set on your device, including its clock changes." },
	],
	seoDescription: "See how long ago a date was, or how far away it is, as a short phrase and as exact years, months, days and hours. Ten languages, live against now.",
};

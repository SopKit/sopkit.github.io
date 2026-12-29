import type { ManualToolContent } from "../../tool-manual-content";

// Written from AddDaysCalculator.tsx. Worked dates are checked in tests/unit/add-days.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Choose a start date, type how many days to add or subtract, and the new date appears with its weekday. The page opens on today plus 30 days, and the table under the result already lists the dates 7, 10, 14, 30, 45, 60, 90, 120, 180 and 365 days away.

## Example: a 90-day deadline

A contract signed on Wednesday, 15 April 2026 gives you 90 days. April has 15 days left, May adds 31 and June 30, which makes 76. The other 14 fall in July, so the deadline is Tuesday, 14 July 2026.

Turn on Count the start date as day 1 and the answer becomes Monday, 13 July. Turn on Count weekdays only instead, and 90 weekdays run to Wednesday, 19 August.

## Does the first day count?

This is where most wrong deadlines come from. Two readings are in common use:

- The day of the event is day 0. "Within 30 days of delivery" is often read this way, and it is how the calculator starts out.
- The day itself is day 1. A seven-day course of tablets that starts on Monday ends on Sunday, not on the next Monday.

The two differ by exactly one day. The contract, notice or rule you are working from decides which applies, so read its wording before you rely on either date.

## Why 30 days and one month disagree

Days are all the same size on a calendar and months are not. From 31 January 2026, adding 30 days gives 2 March, while adding 1 month gives 28 February. When the target month has no matching day, the calculator uses that month's last day, so the same sum in the leap year 2028 gives 29 February. If you fill in several boxes, years and months are applied first, then weeks and days.

Three months from 15 April is 15 July, one day later than 90 days. Use the unit your document names.

## Weekdays only

Saturdays and Sundays are skipped, and a Friday plus 1 is the next Monday. The start date is not counted unless you ask for it, which matches the WORKDAY function in a spreadsheet. Public holidays are not removed because they depend on the country, and often on the state. In countries where the weekend is Friday and Saturday, count by hand or use calendar days.

Clock changes cannot shift the answer. The calculator works with whole dates and never with hours, so a 23-hour day in March still counts as one day.`,
	features: [
		"Adds or subtracts days, weeks, months and years in one step",
		"Weekday, short form and day of the year for the resulting date",
		"Weekdays-only counting that skips Saturdays and Sundays",
		"A switch for rules that count the start date as day 1",
		"Table of ten common periods from your date, with weekday versions on wider screens",
		"Leap years and short months handled for any year from 1 to 9999",
	],
	howToUse: {
		name: "How to add days to a date",
		steps: [
			{ name: "Set the start", text: "Pick a Start date, or press Today." },
			{ name: "Choose a direction", text: "Select Add or Subtract. A negative number in a box also reverses it." },
			{ name: "Enter the amount", text: "Type into Days, Weeks, Months or Years. Leave the others at 0." },
			{ name: "Match your rule", text: "Turn on Count weekdays only or Count the start date as day 1 if your deadline is defined that way." },
			{ name: "Take the date", text: "Read it under Result and press Copy to paste it with its weekday." },
		],
	},
	faqs: [
		{ question: "What is the date 90 days from today?", answer: "Open the page and look at the row marked 90 in the table. It is worked out from today's date on your device." },
		{ question: "Can I subtract days to find a past date?", answer: "Yes. Select Subtract and enter the number. For example, 90 days before 15 January 2026 is 17 October 2025." },
		{ question: "Is 30 days the same as one month?", answer: "Only in months with 30 days. From 31 January 2026, 30 days lead to 2 March, but one month leads to 28 February." },
		{ question: "How do I add business days?", answer: "Turn on Count weekdays only and enter the number under Weekdays. Then move the date later by one weekday for each public holiday that falls in the period." },
		{ question: "Does it handle leap years?", answer: "Yes. 28 February 2028 plus one day is 29 February, while in 2026 it is 1 March. Century years follow the Gregorian rule, so 2100 is not a leap year." },
	],
	seoDescription: "Add or subtract days, weeks, months or years from a date and see the weekday it lands on. Count weekdays only, or count the start date as day 1.",
};

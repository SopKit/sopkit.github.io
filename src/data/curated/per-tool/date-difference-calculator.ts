import type { ManualToolContent } from "../../tool-manual-content";

// Written from DateDifferenceCalculatorTool.tsx and lib/datetime/date-gap.ts. Checked in tests/unit/date-difference-calculator.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Choose two dates and see how many days lie between them, together with the same gap in weeks and in years, months and days. From 14 February to 15 August 2026 there are 182 days, which is 26 weeks exactly, or 6 months and 1 day.

## Does the last day count?

This is where most disagreements start. Normally the start date is left out and the end date is counted, so Monday to Friday is 4 days: four nights in a hotel, four times you go to sleep. That is also what a spreadsheet gives when you subtract two dates.

Leave from Monday to Friday is 5 days, because you are away on both. For that, switch on Count the end date too. It adds one day, and 14 February to 15 August becomes 183.

- Use the first way for nights, ages, loan interest and "days until".
- Use the second for leave, rental days, events and rules that say "both days inclusive".

## Months are not all alike

A gap in months depends on where it starts. From 31 January to 1 March 2027 is 29 days, reported as 1 month and 1 day: one month after 31 January is 28 February, since there is no 31st, and one day more makes 1 March. If money depends on the answer, agree on days and not on months.

February changes the count as well. From 1 February to 1 March is 28 days in 2027 and 29 days in 2028.

## Working days in the same period

The result also splits the days into Monday to Friday and the weekend. In the example that is 130 weekdays and 52 weekend days. Public holidays are not taken off. The Working Days Calculator does that, and it can also use a different weekend.

Hours and minutes are the days times 24 and times 1,440. They ignore the hour that is lost or gained when clocks change, so use them for a rough idea and not for a timesheet.`,
	features: [
		"Days between any two dates from year 1 to 9999",
		"The same gap in weeks and in years, months and days",
		"A switch for counting the end date",
		"Weekdays and weekend days counted separately",
		"Dates in the wrong order still work, with a note",
	],
	howToUse: {
		name: "How to count the days between two dates",
		steps: [
			{ name: "Set both dates", text: "Fill in Start date and End date. The Today button beside each one enters the current date." },
			{ name: "Decide on the last day", text: "Switch on Count the end date too if the first and the last day are both part of the period." },
			{ name: "Read the difference", text: "The large figure is in days. The line below gives months and days, and the list gives weeks and weekdays." },
			{ name: "Copy it", text: "Copy takes the two dates and the result as one line of text." },
		],
	},
	faqs: [
		{ question: "How many days are there between 1 January and 31 December?", answer: "364 in a normal year and 365 in a leap year. Count the end date too and you get the full 365 or 366." },
		{ question: "How many days until a certain date?", answer: "Press Today next to Start date and enter your date as the end." },
		{ question: "Why does another site give one day more?", answer: "It probably counts both the first and the last day. Turn on Count the end date too and the figures should agree." },
		{ question: "Are leap years included?", answer: "Yes. Every 29 February between the two dates adds a day." },
		{ question: "Can I add days to a date here?", answer: "No, this page only measures. The Add Days to a Date tool starts from one date and moves it." },
	],
	seoDescription: "Count the days between two dates, with or without the last day, and see the gap in weeks, months and weekdays. Public holidays are not taken off.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Written from DurationCalculator.tsx. Figures are checked in tests/unit/duration-calculator.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Enter a start time and an end time and you get the hours and minutes between them, with a break taken off if you had one. From 09:15 to 17:45 is 8 h 30 min; with a 30-minute break it is 8 hours of work.

## Shifts that end after midnight

If the end is earlier than the start, the calculator takes it as the next day and says so. A night shift from 22:00 to 06:30 is 8 h 30 min. This covers anything shorter than 24 hours. For longer spans, or when you need to be sure which day is meant, switch to Two dates and times.

## Why the decimal figure looks different

Payroll and invoicing software multiplies hours by a rate, so it needs decimal hours, and 7 h 45 min is 7.75, not 7.45. The result lists both. To convert by hand, divide the minutes by 60 and add them to the hours. The displayed value is rounded to two places: 1 h 40 min shows as 1.67, so for an exact bill multiply the total minutes by the rate and divide by 60.

## Days when the clocks change

In Two dates and times, the answer is the time that really passes in your device's time zone. In New York the clocks go forward on 8 March 2026. From noon on 7 March to noon on 8 March is therefore 23 hours, although the clock faces are a full day apart. From noon on 31 October to noon on 1 November the clocks go back, and the same sum gives 25 hours. A line under the result tells you when this has happened.

The Two times view has no date, so it cannot know about a clock change. If you worked the night the clocks moved, use the view with dates.

## The ISO 8601 line

PT8H30M is the same duration written for software. P marks a period, T starts the time part, and each number carries its unit. Calendar files, YouTube's API and many programming languages use this form. The calculator keeps everything in hours, minutes and seconds, so two days appear as PT48H and never as P2D, because a day is not always 24 hours.`,
	features: [
		"Time between two clock readings, with midnight handled",
		"Optional break in minutes, taken off the total",
		"Dates and times up to thousands of years apart",
		"Allows for clock changes in your own time zone, and says when one falls in between",
		"Decimal hours, total minutes, total seconds and ISO 8601 for the same duration",
	],
	howToUse: {
		name: "How to find the time between two times",
		steps: [
			{ name: "Pick the view", text: "Stay on Two times for one shift or lesson, or open Two dates and times for longer spans." },
			{ name: "Enter both ends", text: "Fill in Start time and End time. The boxes follow your device's 12-hour or 24-hour setting." },
			{ name: "Take off a break", text: "Type the minutes under Break to take off, or leave the box empty." },
			{ name: "Use the result", text: "Copy the duration, or read Decimal hours for a timesheet." },
		],
	},
	faqs: [
		{ question: "How many hours is 9 to 5?", answer: "8 hours. With an unpaid half-hour lunch it is 7 h 30 min, or 7.5 in decimal hours." },
		{ question: "How do I calculate hours worked past midnight?", answer: "Enter the times as they are, such as 22:00 and 06:30. The end is read as the next day, which gives 8 h 30 min." },
		{ question: "How do I turn minutes into decimal hours?", answer: "Divide the minutes by 60. 15 minutes is 0.25, 30 is 0.5 and 45 is 0.75." },
		{ question: "Can I add several durations together?", answer: "Use the Time Calculator for that. It adds a list of times and shows a running total." },
		{ question: "What happens if both times are the same?", answer: "The result is zero. For a full 24 hours, use Two dates and times and choose the next day." },
	],
	seoDescription: "Find the hours and minutes between two times, past midnight too, take off a break and get decimal hours. The date view allows for clock changes.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Written from TimeCalculator.tsx. The timesheet example is a test in tests/unit/time-calculator.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Type your times one per line and they are added as you type, in hours, minutes and seconds. Put a minus sign in front of a line to take it away. A second tab answers the other everyday question: what time will it be 8 hours 45 minutes after 9:30?

## Adding a week of work

The page opens with this list: 7:45, 8:10, 7:50, 8h, 6h 35m and - 45m. The five days come to 38:20, and the last line removes 45 minutes, so the total is 37:35:00. That is 37.58 decimal hours or 2,255 minutes.

A normal calculator cannot do this directly. Adding 7.45 and 8.10 gives 15.55, but 7:45 plus 8:10 is 15:55, and the next line with more than 5 minutes would already be wrong, because minutes carry over at 60 rather than at 100.

## What you can type

- 7:45 or 1:30:20
- 1h 30m, 1h30m, 90 min, 1.5 hours
- 2 days 3h, where a day counts as 24 hours
- PT1H30M, the form used in calendar files

A plain number such as 90 is refused, because it could mean minutes, hours or seconds. The message names the line, so you can find it in a long list.

## Is 1:30 an hour and a half, or a minute and a half?

It depends on what you are adding. For working hours it is hours and minutes. For songs, video clips and race splits it is minutes and seconds. Set it under Read 1:30 as. Times with three parts always mean hours, minutes and seconds. The Running total table shows how each line was understood, which is the quickest way to spot a wrong setting.

## Clock time plus or minus

Open Clock time + or −, enter a start and a length, and the result comes in both 12-hour and 24-hour form. 9:30 am plus 8h 45m is 6:15 pm. Results that pass midnight say "the next day" or "the day before", so 1:00 am minus 2h 30m is 10:30 pm, the day before. This view treats every day as 24 hours. On the two nights a year when clocks change in some countries, the real clock will be an hour off.

The total may pass 24 hours and it can also be negative. It is not turned into days, since 37:35 on a timesheet should stay 37:35.`,
	features: [
		"Adds and subtracts any number of times, one per line",
		"Reads 7:45, 1h 30m, 90 min, 1.5h, 45s and ISO 8601 durations in the same list",
		"Setting for whether 1:30 means hours and minutes or minutes and seconds",
		"Running total that shows how each line was read",
		"Total in hours, decimal hours, minutes and seconds, plus the average line",
		"Clock time after or before a length of time, with the day change named",
	],
	howToUse: {
		name: "How to add and subtract time",
		steps: [
			{ name: "Replace the example", text: "Clear the Times box and type or paste your own list, one time per line." },
			{ name: "Mark deductions", text: "Start a line with a minus sign for a break or anything else to take away." },
			{ name: "Check the reading", text: "Choose what 1:30 means, then compare Read as with what you typed." },
			{ name: "Copy the total", text: "Press Copy next to Total, or use the decimal hours for payroll." },
		],
	},
	faqs: [
		{ question: "How do I add hours and minutes?", answer: "Add the minutes, carry 1 hour for every 60, then add the hours. 7:45 plus 8:10 is 15 hours and 55 minutes." },
		{ question: "Can I paste a column from a spreadsheet?", answer: "Yes, if the column holds one time per row, such as 7:45. Empty rows are skipped." },
		{ question: "How do I add up song or video lengths?", answer: "Set Read 1:30 as to 1 minute 30 seconds, then enter the lengths as 3:42, 4:05 and so on." },
		{ question: "What time is 8 hours from now?", answer: "Open Clock time + or −, set Start time to the current time, and enter 8h as the length." },
		{ question: "Why does it say a number has no unit?", answer: "90 could be 90 minutes or 90 hours. Write 90m, 90h or 90s." },
		{ question: "Can the total be more than 24 hours?", answer: "Yes. Totals keep counting in hours, so a full working week reads as 37:35:00 and not as 1 day 13:35." },
	],
	seoDescription: "Add up a list of times in hours, minutes and seconds, subtract breaks, and see decimal hours. Or find the clock time some hours before or after another.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Written from WeekNumberCalculator.tsx and lib/datetime/week-number.ts. Checked in tests/unit/week-number.test.ts.
export const content: ManualToolContent = {
	whatItIs: `The page opens on today's date and shows its week number, the Monday and Sunday of that week, and the day of the year. You can enter another date, or go the other way: give a year and a week and get its dates.

## Two ways of numbering

The large number follows the international standard ISO 8601, used in most of Europe and in much business software. Weeks begin on Monday, and week 1 is the first week with at least four days in the new year. That is always the week containing 4 January.

In the United States weeks often begin on Sunday and week 1 is simply the week with 1 January in it. The line US week, from Sunday gives that number. The two can differ by one for a whole year, so when someone writes "week 14", ask which they mean or add a date.

## The days around New Year

The first days of January can belong to the last week of the old year, and the last days of December to week 1 of the new one. Friday, 1 January 2027 is in week 53 of 2026 by the ISO rule, but week 1 by the American one. Monday, 29 December 2025 was already in week 1 of 2026.

This is why the page writes "Week 53 of 2026" and not just 53. The year of the week is not always the year of the date. Mixing them up is a common cause of wrong totals in weekly reports.

## Years with 53 weeks

Most ISO years have 52 weeks. A year has 53 when 1 January is a Thursday, or a Wednesday or Thursday in a leap year. Between 2015 and 2040 that happens in 2015, 2020, 2026, 2032 and 2037. The table at the bottom lists every week of a year with its dates, 53 of them where there are 53.

## In a spreadsheet

Excel's WEEKNUM counts the American way unless told otherwise. WEEKNUM with 21 as the second argument gives the ISO number, the same as the large one here.`,
	features: [
		"ISO 8601 week for any date from year 1 to 9999",
		"US week number, counted from Sunday, beside it",
		"First and last day of any week of any year",
		"Day of the year, and how many weeks the year has",
		"A table of all weeks, with buttons for the year before and after",
	],
	howToUse: {
		name: "How to find a week number",
		steps: [
			{ name: "Pick the date", text: "The Date field starts on today. Change it, and the week appears below." },
			{ name: "Read the week", text: "The heading gives the ISO week and its year. The US number is in the list under it." },
			{ name: "Find the dates of a week", text: "Under Dates of a week, type the Year and the Week to see where it starts and ends." },
		],
	},
	faqs: [
		{ question: "What week is it now?", answer: "It is the large number shown when the page opens, based on the date of your device." },
		{ question: "Does the week start on Monday or Sunday?", answer: "In the ISO system on Monday. The US number on this page counts from Sunday." },
		{ question: "How many weeks are in 2027?", answer: "52 by the ISO count. 2026 has 53." },
		{ question: "Why does 1 January show week 52 or 53?", answer: "When 1 January is a Friday, Saturday or Sunday, most of that week lies in the old year, so ISO gives it to the old year." },
		{ question: "What does 2026-W53-3 mean?", answer: "It is the ISO way to write a date: year 2026, week 53, third day, which is Wednesday, 30 December 2026." },
	],
	seoDescription: "Find the ISO week number of today or any date, the US number next to it, and the first and last day of any week. Shows which years have 53 weeks.",
};

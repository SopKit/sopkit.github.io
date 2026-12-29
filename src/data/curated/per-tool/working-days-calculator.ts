import type { ManualToolContent } from "../../tool-manual-content";

// Written from WorkingDaysCalculatorTool.tsx and lib/datetime/working-days.ts. Checked in tests/unit/working-days-calculator.test.ts.
export const content: ManualToolContent = {
	whatItIs: `This calculator counts the working days between two dates, without weekends and without the holidays you list. It can also run the other way: give it a start date and a number of working days and it finds the date.

## Holidays are your decision

No holiday is taken off by itself. States, companies and schools all have their own, so a list that was chosen for you would often be wrong without your noticing. Enter one date per line, with a name if you like, or add one of three official lists and delete what does not apply:

- India, central government offices, 2027, from the Department of Personnel and Training. It is the list for offices in Delhi; other states differ, and dates that depend on the moon can move.
- United States, federal holidays, 2026 to 2028, from the Office of Personnel Management, on the days they are observed.
- England and Wales, bank holidays, 2026 to 2028, from GOV.UK.

## October 2027 in India

Take 1 to 31 October 2027 with a weekend of Saturday and Sunday and the Indian list added. There are 31 calendar days. Ten are Saturdays and Sundays, which leaves 21. Diwali on Friday, 29 October takes one more, so there are 20 working days.

The list also holds Gandhi's birthday on 2 October and Dussehra on 9 October, but both fall on a Saturday in 2027. They are shown under Already on a day off and are not subtracted a second time. That double subtraction is the usual error when people do it by hand.

## What counts as a weekend

Tick the days off that apply to you. A six-day week has only Sunday ticked, and in countries where the weekend is Friday and Saturday you can tick those. January 2027 has 25 working days in India with Sunday as the only day off, after Republic Day is taken away.

## Counting rules

When you count between two dates, both the first and the last are included if they are working days. When you look for a date, counting starts on the next day: 10 working days after Friday, 18 December 2026, with the bank holidays of England and Wales, is Wednesday, 6 January 2027.

Contracts and courts can define a working day in their own way. Check the wording before you rely on a deadline.`,
	features: [
		"Counts working days between two dates, both included",
		"Finds the date a number of working days before or after another",
		"Any days of the week can be days off",
		"Your own holidays, or official lists for India, the US, and England and Wales",
		"Names every holiday that was taken off, and those that fell on a day off anyway",
	],
	howToUse: {
		name: "How to count working days",
		steps: [
			{ name: "Choose what you need", text: "Open Count working days for a total, or Find a date to move from a start date." },
			{ name: "Enter the dates", text: "Fill in Start date and End date, or the Start date and the number of Working days." },
			{ name: "Tick the days off", text: "Under Days off every week, mark the weekend that applies to you." },
			{ name: "Add the holidays", text: "Type them one per line, or open a list under Add an official list and press its Add button." },
		],
	},
	faqs: [
		{ question: "Are the start and end dates counted?", answer: "Yes, both, in Count working days. In Find a date the start date is day 0 and counting begins the day after." },
		{ question: "Does it know the holidays of my state?", answer: "No. Copy them from your state's or employer's notice into the holiday box." },
		{ question: "What if a holiday falls on a Sunday?", answer: "It is not taken off, since you were not working that day. If your employer gives another day instead, enter that date." },
		{ question: "Can I count backwards?", answer: "Yes. In Find a date, enter a negative number such as -5." },
		{ question: "How many working days are in a month?", answer: "Usually 20 to 23 with a two-day weekend, before holidays. Enter the first and last day of the month for the exact figure." },
	],
	seoDescription: "Count working days between two dates or find the date after a number of them. Choose your own days off and add holidays by hand or from official lists.",
};

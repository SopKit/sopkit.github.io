import type { ManualToolContent } from "../../tool-manual-content";

// Written from NoticePeriodCalculator.tsx and lib/datetime/notice-period.ts. Checked in tests/unit/notice-period-calculator.test.ts.
// UK counting rule: https://www.gov.uk/handing-in-your-notice/giving-notice
export const content: ManualToolContent = {
	whatItIs: `Enter the day you resign and the length of your notice, and this page gives the last day of the notice period. If you want to leave sooner, it also counts the days you would not work and what they come to in pay.

## The day that causes the argument

Is the day you hand in your letter the first day of notice, or is it the day after? The answer moves your last day by one. The British government's guidance says that notice usually runs from the start of the day after you handed it in. Other contracts count the same day. The page starts with the day after; change Counting starts if yours says otherwise, and ask your HR department if it says nothing.

With 30 days of notice given on 15 November 2026, the last day is 15 December when counting starts the next day, and 14 December when it starts at once.

## Days are not months

Sixty days and two months are different lengths. For notice given on 4 January 2027, 60 days end on 5 March and 2 months on 4 March. For notice given on 1 July they end on 30 August and 1 September. Use the unit that is written in your contract.

A month of notice ends on the same date of the next month. If that date does not exist, it is the last day of the month: one month from 31 January 2027 ends on 28 February.

## Buying out the rest

Some employers let you go early if you pay for the days you do not work, or if they are taken from your final salary. Suppose you earn 60,000 a month, have 30 days of notice from 15 November and want to stop on 25 November. Twenty days are missing. At 60,000 ÷ 30, a day is worth 2,000, so the buyout is 40,000.

Two things change that figure, and only your contract or HR can settle them:

- Which pay counts. It may be basic pay only, or the full gross amount.
- How a month is divided. Thirty days is simple, 26 working days makes each day dearer, and yearly pay ÷ 365 falls slightly below the first.

A buyout is usually something the employer may accept, not a right.

## What is left out

Tax on the payment, unused leave that is set off against notice, garden leave and the minimum notice in your country's law are not included. The count is in calendar days. When the last day is a Saturday or Sunday, the page says so and names the Friday before it.`,
	features: [
		"Last day for notice in days or in months",
		"Counting from the day you resign or from the day after",
		"Days missing if you leave early, and their value",
		"Three ways to work out one day of pay",
		"Tells you when the last day is on a weekend",
	],
	howToUse: {
		name: "How to find your last day at work",
		steps: [
			{ name: "Enter the resignation", text: "Set Date you give notice to the day your employer receives the letter." },
			{ name: "Enter the notice period", text: "Choose Days or Months and type the number, or press one of the usual lengths." },
			{ name: "Check the counting rule", text: "Leave Counting starts on the day after, or change it to match your contract." },
			{ name: "Try an earlier date", text: "Under Leaving earlier, fill in your own last working day and your monthly pay to see the missing days and their cost." },
		],
	},
	faqs: [
		{ question: "Do weekends and holidays count towards notice?", answer: "In this calculator yes, since notice is normally given in calendar days. If your contract says working days, use the Working Days Calculator." },
		{ question: "How long is a 90 day notice period in months?", answer: "Just under three. Notice given on 15 November 2026 ends on 13 February 2027 with 90 days, and on 15 February with three months." },
		{ question: "Can I leave before my notice ends?", answer: "Only if your employer agrees or your contract allows it. Get the new date and any payment in writing." },
		{ question: "Which salary is used for a notice buyout?", answer: "The one named in your contract or company policy, often basic pay. Enter that amount, since the page cannot know it." },
		{ question: "Which currency does it use?", answer: "None in particular. The result is in the same money as the pay you typed." },
	],
	seoDescription: "Find the last day of a notice period in days or months, counted from the day you resign or the day after, and what the days you do not work would cost.",
};

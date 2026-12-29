import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Divide minutes by 60 to get hours, and hours by 24 to get days. 90 minutes is 1.5 hours. The converter handles fourteen units, from nanoseconds to centuries, and also writes each amount as days, hours, minutes and seconds.

## Decimal hours on a timesheet

1.75 hours is 1 hour 45 minutes, not 1 hour 75. The part after the point is a fraction of 60 minutes: 0.1 hour is 6 minutes and 0.25 hour is 15. A payroll figure of 7.4 hours is 7 h 24 min, and the first row of the list shows it in that form.

## How long is a million seconds?

11 days, 13 hours, 46 minutes and 40 seconds. A billion seconds is 31.7 years. That jump is why a timeout typed in the wrong unit causes so much trouble in software. JavaScript timers count milliseconds, many Unix tools count seconds, and a value of 30 sent to the wrong one waits 0.03 seconds.

## Months and years need a decision

Seconds to weeks are fixed. Months are not, since they run from 28 to 31 days, and a year has 365 or 366. The page therefore offers:

- Average month: 30.436875 days, one twelfth of an average year.
- Year of 365 days: a plain calendar year without a leap day, 8,760 hours.
- Average year: 365.2425 days, the mean of the Gregorian calendar over 400 years, 8,765.82 hours.

Use the 365-day year for a yearly electricity or rent estimate. Use the average year for long spans, where leap days add up. Decade and Century are built on the average year.

A month is not four weeks. The average is 4.35 weeks, so a weekly wage times 4 falls short of a monthly one.

## Contract periods

Do not use average months for a notice period or a loan date. "Three months from 30 November" is a date question with its own rules, and a date calculator answers it. This page also does not deal with time zones.`,
	features: [
		"Nanoseconds, microseconds and milliseconds for programming, up to centuries for history",
		"Breakdown line such as 11 d 13 h 46 min 40 s",
		"365-day year and average Gregorian year listed separately",
		"Fortnight, decade and average month included",
		"Common values for seconds, minutes, hours, days and weeks",
	],
	howToUse: {
		name: "How to convert minutes, hours and days",
		steps: [
			{ name: "Enter the duration", text: "Type one number in Value, such as 90 or 7.4." },
			{ name: "Choose both units", text: "From starts on Minute and To on Hour." },
			{ name: "Read it as a clock would", text: "The row called Days, hours, minutes, seconds splits the same duration into whole parts." },
			{ name: "Check the year type", text: "For months and years, look under How it is worked out to see how many days were counted." },
		],
	},
	faqs: [
		{ question: "How many minutes is 1.75 hours?", answer: "105 minutes, or 1 hour 45 minutes." },
		{ question: "How many hours are in a year?", answer: "8,760 in a 365-day year and 8,784 in a leap year. The long-run average is 8,765.82." },
		{ question: "How many seconds are in a day?", answer: "86,400, which is 24 × 60 × 60." },
		{ question: "How many weeks are in a month?", answer: "4.348 on average. Only a February of 28 days is exactly four weeks." },
		{ question: "How do I turn hours and minutes into decimal hours?", answer: "Only the minutes change: 24 minutes is 24/60 = 0.4 of an hour, so 7 h 24 min is 7.4." },
		{ question: "Does it convert between time zones?", answer: "No. It changes the unit of a duration. For the time in another city, use the time zone converter." },
	],
	seoDescription: "Convert minutes to hours, seconds to days and ms to seconds, up to centuries. Splits any duration into d, h, min, s and says which year length it uses.",
};

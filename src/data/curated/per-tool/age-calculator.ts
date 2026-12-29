import type { ManualToolContent } from "../../tool-manual-content";

// Written from AgeCalculatorTool.tsx and lib/datetime/age.ts. Checked in tests/unit/age-calculator.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Enter a date of birth and the age calculator gives the exact age in years, months and days. It uses today unless you choose another date, so it also answers "how old will I be on 1 July?" or "how old was she when they moved?".

## One example in full

Someone born on 14 July 1998 is 28 years, 5 months and 16 days old on 30 December 2026. That is 10,396 days. The next birthday is on Wednesday, 14 July 2027, in 196 days, when they turn 29.

The years count birthdays. The months count from the last birthday, and the days from the last monthly date. If a month has no such date, its last day is used: for a birthday on the 31st, the February step falls on the 28th or 29th.

## Born on 29 February

Three years in four have no 29 February, and rules differ on what happens then. Maryland's law, for one, says that a person born on that day reaches an age on 1 March in other years. Others use 28 February. The page asks which of the two you want as soon as you enter such a birth date.

It matters on two days in the year. Born on 29 February 2008, you are still 17 on 28 February 2026 if birthdays move to 1 March, and 18 if they move to 28 February.

## Age limits on forms

Exams, sports and pensions usually ask for the age on a fixed day, not today. Put that day into Age on this date. Read the rule closely: "not older than 25 on 1 August" and "has not reached 25 before 1 August" are different conditions, and only the notice itself settles which applies.

## The smaller facts

You also get the weekday of the birth, the star sign, and the Chinese zodiac animal. The animal changes at Chinese New Year, in January or February, and not on 1 January. A person born on 31 January 2000 is a Rabbit and not a Dragon.

Hours and minutes are counted from midnight to midnight, because the time of birth is not asked. The birth date is not stored and does not leave the page.`,
	features: [
		"Age in years, months and days on today's date or any other",
		"The same age in months, weeks, days, hours and minutes",
		"Days until the next birthday, with its weekday",
		"A choice of 28 February or 1 March for leap day birthdays",
		"Dates of coming milestones, such as 10,000 days or 30 years",
	],
	howToUse: {
		name: "How to calculate an age",
		steps: [
			{ name: "Enter the birth date", text: "Fill in Date of birth. You can type it or open the calendar." },
			{ name: "Choose the day", text: "Age on this date starts on today. Change it for an exam date or a past event; Use today brings it back." },
			{ name: "Settle a leap day", text: "For 29 February, choose 1 March or 28 February under Birthday in years without a 29 February." },
			{ name: "Copy the result", text: "Press Copy to take the age with both dates." },
		],
	},
	faqs: [
		{ question: "How do I work out an age by hand?", answer: "Take the birth year from the current year, then subtract one if this year's birthday has not come yet. For months and days, count on from the last birthday." },
		{ question: "How many days old am I?", answer: "Look at Days under The same age in one unit. The day of birth is day 0, so you are 1 day old the next day." },
		{ question: "When will I be 10,000 days old?", answer: "At 27 years and about 4 and a half months. The exact date is listed under What comes next until it has passed." },
		{ question: "Which day is a leap year baby's birthday?", answer: "29 February in leap years. In other years it depends on the law or on the family, so the page offers both 28 February and 1 March." },
		{ question: "Can I use it for something other than a person?", answer: "Yes. A car, a company or a wedding has an age too. Enter the first day as the date of birth." },
	],
	seoDescription: "Find an exact age in years, months and days today or on any date, the days until the next birthday, and the age of people born on 29 February.",
};

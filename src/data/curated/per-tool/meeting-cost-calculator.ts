import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Six people in a room for 45 minutes, at an average cost of 60 an hour each, cost 270. If they meet every week, that is 14,040 a year and 234 hours of working time. Fill in your own meeting to see its price for one time, per minute and per year.

## What to enter as the hourly cost

This figure decides whether the result means anything. A salary divided by paid hours is the start: 90,000 a year over 2,080 hours (52 weeks of 40) is 43.27 an hour. An employee also costs the company payroll taxes, benefits, equipment and space, and does not work all 2,080 hours because of holidays. Ask finance for a loaded rate if there is one. Otherwise raise the plain figure by a percentage you can defend, and say which one you used.

For a mixed group, use the average. Two people at 90 and four at 45 come to 360 for the group, or 60 each. There is no need to list names or show anybody's pay, and you should not when you share the result.

## Counting the time that is not on the calendar

A half-hour call rarely takes half an hour. People stop what they are doing early and need a while to get back to it. If you think each person loses another ten minutes, enter 40 instead of 30. Preparation can be added in the same way: six people reading for ten minutes is ten more minutes on the length.

## Using the number well

- Compare changes, not meetings. Cutting the example from 45 to 30 minutes saves 90 each time, 4,680 over 52 weeks.
- Leaving out two of the six people saves the same 90. Ask who only needs the notes.
- Cost per minute, 6.00 here, is useful when ten people wait for one who is late.
- A meeting that costs 270 and settles a question worth thousands is cheap. The price says what went in and nothing about what came out.

The money is mostly not extra spending, since salaries are paid either way. Read it as working time that could have gone somewhere else. For outside consultants or lawyers who bill by the hour, it is a real invoice.`,
	features: [
		"Cost of one meeting, per minute and per year",
		"Working time in person-hours, for teams that would rather not talk about money",
		"Any length, any number of people and any currency label",
		"Yearly total for a meeting that repeats: 52 for weekly, 12 for monthly",
		"No names or salaries needed, only an average",
	],
	howToUse: {
		name: "How to calculate the cost of a meeting",
		steps: [
			{ name: "Enter the group", text: "Fill in People in the meeting and Length (minutes)." },
			{ name: "Set the rate", text: "Type the Average cost of one person per hour." },
			{ name: "Say how often", text: "Times held each year is 52 for a weekly meeting, about 250 for a daily one and 1 for a single event." },
			{ name: "Get the cost", text: "Change the Currency label if you need to, then press Work out the cost." },
		],
	},
	faqs: [
		{ question: "How do you calculate the cost of a meeting?", answer: "People × hours × average hourly cost. Ten people for one hour at 50 cost 500." },
		{ question: "How do I turn a salary into an hourly cost?", answer: "Divide the yearly salary by 2,080 for a 40-hour week. Then add your company's extra costs per employee, such as payroll tax and benefits." },
		{ question: "What does a daily 15-minute stand-up cost?", answer: "With eight people at 60 an hour, 120 each day. Over 250 working days that is 30,000 a year." },
		{ question: "Does it count the time while the meeting runs?", answer: "No, it works from the length you enter. Multiply the cost per minute by the minutes gone if you want a running figure." },
		{ question: "Is meeting cost real money?", answer: "Salaries are paid with or without the meeting, so it is mainly a measure of time used. It becomes real when it leads to overtime, or when somebody bills by the hour." },
	],
	seoDescription: "Work out what a meeting costs from the number of people, its length and an hourly rate. Shows cost per minute, per year and the working hours used.",
};

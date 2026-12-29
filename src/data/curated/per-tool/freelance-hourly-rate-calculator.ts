import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To take home $60,000 a year with $12,000 of business costs, 25% tax and 25 billable hours a week, a freelancer has to charge about $88 an hour. The page opens with this example. Replace the numbers with your own and you get an hourly rate, a day rate and the total to invoice in a year.

## From take-home pay to a rate

The calculator works backwards from the money you want to keep:

- $60,000 is what is left after 25% tax, so the profit must be $60,000 ÷ 0.75 = $80,000
- Add the $12,000 of costs: $92,000
- Add a 10% margin for quiet months: $101,200
- Divide by the hours you can bill: 46 weeks × 25 hours = 1,150 hours

That gives $88.00 an hour, or $440 for a day of five billable hours.

Costs are added after the tax step. Business expenses reduce your taxable profit, so they should not be marked up for tax a second time. Doing that by mistake would push the example to $91.83.

## Why a salary divided by 2,080 fails

An employee on $60,000 works out at $28.85 an hour over 52 weeks of 40 hours. Copying that number is the usual way new freelancers end up short. Nobody pays you for sick days, for finding clients, or for writing invoices. You also cover your own equipment, insurance and pension.

Billable hours make the largest difference. If you really could bill 40 hours in each of the 46 weeks, $55 an hour would do. At 25 it takes $88, and at 15 it takes $146.67. Look at your calendar for the last three months before you fill in this box. Most people guess too high.

## Which tax rate to type

Use the average share of profit that goes to income tax and social contributions, not the rate of your top bracket. Your last tax bill divided by your last profit is a good value. In the US include self-employment tax, and in the UK include Class 4 National Insurance. In India, freelancers who use presumptive taxation can work with a much lower figure.

## What to do with the number

Treat it as a floor. Below it the year does not add up. What clients will pay depends on your field and on what the work is worth to them, and that may be well above it.

For a fixed-price job, multiply the rate by the hours you expect, including meetings and corrections, and then add some room for the part you have not thought of. For a retainer, "A month's income" is what all clients together should bring in each month.

Sales tax, VAT or GST goes on top. You collect it and pass it on, so it is not income.`,
	features: [
		"Hourly and day rate from the pay you want to take home",
		"Tax worked out on profit, with costs added after it",
		"Weeks off and non-billable time taken into account",
		"Safety margin for quiet months and late payers",
		"Breakdown of what a year has to bring in",
		"Rates in dollars, pounds, euros or rupees",
	],
	howToUse: {
		name: "How to set a freelance hourly rate",
		steps: [
			{ name: "Enter Take-home pay you want", text: "The amount to live on for a year, after tax." },
			{ name: "Add Business costs, tax and margin", text: "Leave a box empty if it does not apply to you." },
			{ name: "Fill in Time you can bill", text: "Weeks off should include holidays and sick days. Count client work only as billable hours." },
			{ name: "Read Hourly rate to charge", text: "The Day rate and What a year must bring in are listed below it." },
		],
	},
	faqs: [
		{ question: "How many billable hours a week is realistic?", answer: "It varies a lot, but 20 to 30 is common for people who work full time on their own. The rest goes on admin, sales and learning." },
		{ question: "How do I turn my old salary into a freelance rate?", answer: "Enter your former net pay as the take-home amount. Then add what the employer used to cover, such as equipment, insurance and pension, to the business costs." },
		{ question: "Should I charge by the hour or by the project?", answer: "Hourly suits open-ended work. A project price suits a clear result, and rewards you for being fast. The hourly figure is useful in both cases as a check." },
		{ question: "Is the safety margin taxed?", answer: "Yes, if the year goes well and you do not need it, it becomes extra profit and is taxed like the rest." },
		{ question: "What if clients say the rate is too high?", answer: "Change one input at a time to see what it costs you to go lower. Fewer weeks off or lower costs may be a better answer than a lower rate." },
	],
	seoDescription: "Work out the hourly and day rate you need as a freelancer from take-home pay, costs, tax, weeks off and the hours you can really bill. With a full breakdown.",
};

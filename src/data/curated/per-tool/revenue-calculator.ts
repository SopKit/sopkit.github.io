import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Multiply what you sell in a month by the average price and you have monthly revenue. This page carries that forward with a growth rate, month by month, or works backwards from a revenue goal to the number of sales you need.

## What 5% a month does to a year

200 orders at 30 are 6,000 a month. Flat, that is 72,000 a year. With 5% growth each month the twelfth month brings 10,262.04 and the year adds up to 95,502.76. With a decline of 5% the year ends at 55,156.79 and the last month at 3,412.80. Month 1 is always today's level; growth starts in month 2.

Steady growth for a year is rare. Try a low and a high rate, and plan your costs on the low one.

## From a target to daily work

"We need 25,000 next month" is hard to act on. At an average price of 48 it means 521 sales, or 20 on each of 26 selling days. If you know that one visitor in 25 buys, you also know how many visitors that takes.

There are three ways to reach it: more customers, more purchases per customer, or a higher price. Change one number at a time to see which moves the result most.

## Revenue is not what you keep

- Leave out VAT, GST or sales tax, which you only pass on
- Take off refunds and discounts you gave
- Count a yearly subscription as twelve monthly parts if you want to see a steady trend

Costs do not appear here. For profit, subtract the cost of goods and your fixed costs, or use a break-even calculation to see from which sale on you earn.`,
	features: [
		"Monthly projection for up to 120 months",
		"Growth or decline with one signed percentage",
		"Total next to what the same period brings without growth",
		"Table with revenue and running total for each month",
		"Sales needed, in total and per selling day",
	],
	howToUse: {
		name: "How to project revenue",
		steps: [
			{ name: "Enter a normal month", text: "Units or customers per month and the Average price they pay." },
			{ name: "Set Monthly growth", text: "Use the average of your last six months. A minus sign means decline." },
			{ name: "Choose the Months", text: "12 for a yearly plan. Check the table for the month in which you pass a goal." },
			{ name: "Try Sales for a target", text: "Type the revenue you want to get units and units per day." },
		],
	},
	faqs: [
		{ question: "How do I turn yearly growth into monthly growth?", answer: "Take the twelfth root. 60% a year is about 4% a month, because 1.04 multiplied by itself twelve times is 1.6." },
		{ question: "What is the difference between revenue and sales?", answer: "People use them for the same thing. In accounts, revenue can also hold other income such as rent or interest." },
		{ question: "I sell products at many prices. Which one do I use?", answer: "Divide last month's revenue by the number of orders. That average order value is the right price for the projection." },
		{ question: "Does it handle seasons?", answer: "No, growth is the same every month. For a seasonal business run the good months and the quiet months separately." },
		{ question: "Can I use it for recurring revenue?", answer: "Yes. Enter subscribers and the monthly fee, and use net growth: new subscribers minus those who leave." },
	],
	seoDescription: "Project monthly revenue with growth or decline for up to 120 months, or find how many sales a revenue target takes in total and per selling day.",
};

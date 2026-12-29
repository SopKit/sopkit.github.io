import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Markup is profit as a percentage of cost. Buy for 60, add 50% and you sell for 90. This page works in four directions: price from markup, markup from price, price from a margin, and the highest cost you can accept.

## Markup is not margin

Both describe the same profit against different numbers. The 30 you earn on that item is 50% of the cost but only 33.33% of the price. Mixing them up is expensive. A shop that wants to keep 35% of every sale and adds 35% to a cost of 240 sells at 324 and keeps 25.93%. The right price is 369.23, a markup of 53.85%.

Common pairs, markup first:

- 25% is a margin of 20%
- 50% is a margin of 33.33%
- 100% is a margin of 50%
- 150% is a margin of 60%
- 200% is a margin of 66.67%

A margin can never reach 100% while the item costs anything. A markup has no upper end.

## Pricing backwards from the market

Often the price is already decided, because customers will not pay more than 499. If you need a 60% markup, Highest cost says you may pay 311.88 for the item, delivered. Take that number to your supplier.

## Count the whole cost

Cost per unit should hold everything that rises with each item: purchase price, inbound freight, customs, packaging, and card or marketplace fees if they are fixed amounts. Fees that are a percentage of the price behave differently, since they grow with the markup. Rent and salaries are not in here at all; they are what the profit has to pay for.

Prices in this calculator are without VAT or sales tax. Add the tax at the end.`,
	features: [
		"Four modes: selling price, markup, from a margin, highest cost",
		"Always shows markup and margin next to each other",
		"Profit per unit, or loss if the price is below cost",
		"Refuses a margin of 100% or more and explains why",
		"Copy button for the inputs and the result",
	],
	howToUse: {
		name: "How to calculate markup",
		steps: [
			{ name: "Decide what you are looking for", text: "Pick the tab: Selling price, Markup, From a margin or Highest cost." },
			{ name: "Enter the two numbers you know", text: "Cost and markup, cost and price, or price and markup." },
			{ name: "Compare the percentages", text: "Look at Margin as well, since your accountant and most reports use that one." },
		],
	},
	faqs: [
		{ question: "What is the formula for markup?", answer: "(Price - cost) / cost × 100. For a cost of 240 and a price of 399 that is 66.25%." },
		{ question: "How do I turn a margin into a markup?", answer: "Divide the margin by 100 minus the margin, then multiply by 100. 40% margin gives 40 / 60 = 66.67% markup." },
		{ question: "What does keystone pricing mean?", answer: "Doubling the cost: a markup of 100%, common in clothing and gift shops." },
		{ question: "What is a good markup?", answer: "It depends on how fast the goods sell and how much help the buyer needs. Groceries live on small ones, furniture and jewellery need large ones." },
		{ question: "Should the discount come out of the markup?", answer: "Yes. If you plan a 20% sale, raise the first price enough that the reduced one still covers your needed markup." },
	],
	seoDescription: "Get a selling price from cost and markup, turn a margin into a markup, or find the highest cost for a fixed price. Shows markup and margin together.",
};

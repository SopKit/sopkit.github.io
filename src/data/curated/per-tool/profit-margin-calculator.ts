import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Buy at 40, sell at 100, and your gross profit is 60. That is a margin of 60% and a markup of 150%: one sale, two percentages. Enter a cost and a price to get both, or open Find the price to start from the margin you want.

## Margin and markup

Both compare the same profit with something, and the something differs.

- Margin = profit ÷ selling price. 60 ÷ 100 = 60%.
- Markup = profit ÷ cost. 60 ÷ 40 = 150%.

Mixing them up is an expensive mistake. Suppose an item costs 40 and you want to keep half of what customers pay. Adding 50% to the cost gives a price of 60, and only 20 of that is profit, a margin of 33.33%. The price you need is 80, from 40 ÷ (1 − 0.5). Find the price shows both figures next to each other, so you can see which one a supplier or a colleague is talking about.

A margin can come close to 100% but not reach it unless the item cost you nothing. A markup has no upper limit.

## Gross or net

The first figure only takes off what the item cost you. Put card fees, shipping, packaging and advertising for one unit in Other costs per unit, and a second pair of lines appears. With 15 of such costs in the example, profit falls to 45 and the margin to 45%.

That is still not the net profit in your accounts. Rent, wages, software and tax belong to the whole business, not to one unit. You can add a share by dividing a month's fixed costs by the units you expect to sell, but the result then depends on that guess.

## Points to watch

- Use prices without sales tax or VAT. The tax passes through you. Leaving 20% VAT in a price of 120 makes a margin look larger than it is.
- A discount comes out of the profit. Taking 10% off a price of 100 with a cost of 40 cuts profit from 60 to 50, which is a sixth of it.
- Returns count too. If one order in twenty comes back unsellable, spread its cost over the other nineteen.
- Selling below cost gives a negative margin, and the page says how much each sale loses.`,
	features: [
		"Gross margin, markup and profit from cost and price",
		"Finds the price for a margin you choose, with the markup price beside it",
		"Optional costs per unit, such as fees and shipping, for a margin after those costs",
		"Total profit for a number of units",
		"Handles a zero cost and sales at a loss without breaking",
	],
	howToUse: {
		name: "How to calculate profit margin",
		steps: [
			{ name: "Choose the direction", text: "Find the margin if you know the price, Find the price if you know the margin you need." },
			{ name: "Enter one unit", text: "Type the Cost price and the Selling price, both without sales tax." },
			{ name: "Add other costs", text: "Other costs per unit is for fees, shipping and packaging." },
			{ name: "Read the result", text: "Gross profit margin is on top, with markup and profit below. Units sold adds a total." },
		],
	},
	faqs: [
		{ question: "How do I calculate a 30% margin?", answer: "Divide the cost by 0.7. An item that costs 35 has to sell for 50 to leave 30%." },
		{ question: "What markup gives a 50% margin?", answer: "100%. Doubling the cost makes half of the price profit. For a 25% margin the markup is 33.33%, and for 75% it is 300%." },
		{ question: "Can a profit margin be over 100%?", answer: "No, not while the item has a cost, because profit cannot be larger than the price. A markup can." },
		{ question: "What is a good profit margin?", answer: "It depends on the trade. Groceries live on thin margins and high volume, software on wide ones. Compare with your own past figures and with businesses that sell the same thing." },
		{ question: "Is gross margin the same as net margin?", answer: "No. Gross margin takes off only the cost of the goods. Net margin also takes off every other expense of the business, so it is lower." },
	],
	seoDescription: "Get margin, markup and profit from cost and selling price, or find the price for the margin you want. Add fees and shipping to see what is left.",
};

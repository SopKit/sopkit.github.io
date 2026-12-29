import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `With $10,000 of fixed costs, a price of $20 and $8 of cost in every unit, you break even at 834 units, or $16,680 of sales. Each unit leaves $12 after its own cost, and it takes 833.33 of those to cover $10,000. Since nobody buys a third of a unit, the count is rounded up, and the sales figure is for the whole 834.

Break-even units = fixed costs ÷ (price − variable cost per unit)

## Fixed or variable?

Ask whether the bill changes if you sell one more. Rent, salaries, insurance and software do not, so they are fixed. Materials, packing, delivery and card fees do. Some costs are both, such as a phone plan with a base fee and charges per call. Split those, or the answer will lean to one side.

Match the periods. Fixed costs for a month give the units you must sell in a month. For yearly bills, take a twelfth.

## Price moves it more than you think

In the example, charging $22 brings break-even down to 715 units. Dropping to $18 pushes it up to 1,000. A 10% discount therefore needs about 20% more sales just to get back to zero, because the whole $2 comes out of the $12 that was paying your fixed costs. Try your next promotion here before you announce it.

The contribution margin, 60% in the example, gives the same answer in money: $10,000 ÷ 0.60 = $16,667. That version suits a shop or café with hundreds of products, where counting units means little. Use an average margin across what you sell.

## Planning for a profit

Enter an amount in Profit you want and it is treated like one more fixed cost. For $5,000, the example needs 1,250 units and $25,000 of sales. The table under the result shows profit or loss at half, three quarters and up to twice the break-even volume: 417 units lose $4,996 and 1,668 make $10,016.

## When the model breaks

If the price is not above the variable cost, every sale adds to the loss and no volume helps. The page tells you so and gives no number. The straight-line maths also assumes one price, one cost per unit and fixed costs that never step up. Hiring a second person or renting a bigger unit at 1,000 sales creates a new break-even point beyond it. Leave sales tax or VAT out of the price, since that money is not yours. And break-even here is about profit, not cash. If customers pay after 60 days, you can pass it on paper with an empty bank account.`,
	features: [
		"Whole units and the sales value at break-even",
		"Contribution per unit and contribution margin",
		"Units and sales needed for a profit target",
		"Profit or loss at six sales volumes",
		"Clear message when the price can never cover the cost",
	],
	howToUse: {
		name: "How to find your break-even point",
		steps: [
			{ name: "Add up fixed costs", text: "Total one period's rent, pay, insurance and subscriptions in Fixed costs." },
			{ name: "Cost one unit", text: "Enter what one extra sale costs you in Variable cost per unit, including payment and delivery fees." },
			{ name: "Set the price", text: "Type Selling price per unit without tax." },
			{ name: "Aim higher", text: "Add Profit you want, then compare volumes in the table below the result." },
		],
	},
	faqs: [
		{ question: "What is the break-even formula?", answer: "Fixed costs divided by price minus variable cost per unit. $6,000 of fixed costs, a $50 price and $20 of variable cost give 200 units." },
		{ question: "How do I calculate break-even for a service?", answer: "Treat an hour or a job as the unit. The variable cost is whatever that hour costs you, such as a subcontractor or travel, and it may be zero." },
		{ question: "How do I find break-even sales in dollars with many products?", answer: "Divide fixed costs by your average contribution margin. To do that here, enter a price of 100 and your average cost per 100 of sales, then read the sales figure." },
		{ question: "Should I include my own salary?", answer: "Yes, as a fixed cost, if you need to be paid. Leaving it out gives the point where the business survives and you earn nothing." },
		{ question: "How can I lower my break-even point?", answer: "Raise the price, cut the cost of each unit or cut fixed costs. Change one box at a time to see which has the largest effect for you." },
	],
	seoDescription: "Break-even units and sales from fixed costs, variable cost and price, with a profit target and a table of results at six volumes. Assumes one price.",
};

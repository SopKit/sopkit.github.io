import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Food cost percentage is what the ingredients cost divided by the menu price. List the ingredients of a dish with the pack price, the pack size and the amount you use. The page prices the batch, divides it into portions and shows the percentage, the money left per plate and the price that would hit your target.

## Costing a plate of pasta

The example on the page is a tomato pasta for four:

- 500 g of pasta from a 1,000 g pack at 2.40: 1.20
- 1,000 g of tomatoes from a 2,500 g can at 3.60: 1.44
- 120 g of parmesan from a 1,000 g piece at 18.00: 2.16
- Oil, garlic, basil and salt as one sum: 1.20

The batch costs 6.00, so a portion is 1.50. On the menu at 9.50 that is a food cost of 15.8%, and 8.00 is left from each plate. With a target of 30% the price would only need to be 5.00. That does not make 5.00 a sensible price. The 3.50 it leaves may not cover the cook, the rent and the card fee.

## Weigh what you buy, not what you serve

If 1,000 g of onions gives 850 g once peeled, and the recipe needs 850 g peeled, enter 1,000 as Used. The same goes for bones, trimmings and meat that shrinks in the pan. Skipping this is the most common reason why a recipe looks cheaper on paper than in the bank.

Pack size and Used need the same unit, whatever it is. Eggs work as 30 in a tray and 2 used.

## Checking a whole week or month

Recipes tell you what food should have cost. The Week or month tab tells you what it did cost: stock at the start, plus what you bought, minus stock at the end. With 4,000, 9,500 and 3,500 you used 10,000 of food. Against sales of 32,000 that is 31.3%.

This second figure is nearly always higher, because it contains spoilage, large portions, staff meals and theft. The distance between the two is what you can work on. Count the stock on the same weekday each time, value it at what you paid, and keep drinks out of both sides if you only want food.

## How to use the percentage

A low percentage is not the goal in itself. A steak at 40% that leaves 18.00 pays more bills than a soup at 20% that leaves 4.80. Look at the money left per portion first, then at how often the dish is ordered. Use menu prices without sales tax or VAT, or every dish will look better than it is.`,
	features: [
		"Up to 30 ingredients, each priced from the pack you buy",
		"Cost per batch and per portion",
		"Menu price needed for the food cost you aim for",
		"Food cost for a week or month from stock counts, purchases and sales",
		"Points to the ingredient line that has a missing or wrong number",
	],
	howToUse: {
		name: "How to calculate food cost for a dish",
		steps: [
			{ name: "List the ingredients", text: "For each one enter Pack price, Pack size and Used, with both sizes in the same unit." },
			{ name: "Add the small things", text: "Put oil, spices and garnish for the batch in Other food costs." },
			{ name: "Set portions and price", text: "Fill in Portions and Menu price." },
			{ name: "Compare with your target", text: "Enter Target food cost (%) to see the price it calls for." },
			{ name: "Check against reality", text: "Open Week or month and enter your stock counts, purchases and food sales." },
		],
	},
	faqs: [
		{ question: "What is the formula for food cost percentage?", answer: "Cost of the ingredients in one portion, divided by the menu price without tax, times 100. A plate that costs 3.00 and sells for 10.00 has a food cost of 30%." },
		{ question: "How do I price a dish from its food cost?", answer: "Divide the cost per portion by your target. At 1.50 and 30% that is 1.50 ÷ 0.30 = 5.00. Then check that the money left covers your other costs." },
		{ question: "What food cost percentage should I aim for?", answer: "There is no figure that suits every kitchen. Work back from your rent, wages and sales to find the share you can afford to spend on food, and use that as the target." },
		{ question: "Should I include packaging for takeaway?", answer: "Yes, for a takeaway price. Add boxes and bags to Other food costs, multiplied by the number of portions." },
		{ question: "Why is my actual food cost higher than my recipes say?", answer: "Waste, trimming, portions that have grown, staff meals, theft and old prices in the recipe are the usual reasons. Update the pack prices first." },
	],
	seoDescription: "Cost a dish from pack prices and amounts used, then see food cost percentage, profit per plate and target price. Also works out a week or month.",
};

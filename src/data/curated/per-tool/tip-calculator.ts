import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter the bill, a tip percentage and the number of people, and you get the tip, the full amount and what each person owes. If the bill does not divide evenly, the page says who pays the odd cent instead of hiding it. A second tab splits by what each person ordered.

## Splitting evenly

Take a bill of 86.40 with an 18% tip for four people. The tip is 15.55 and the total 101.95. A quarter of that is 25.4875, which nobody can pay. Four payments of 25.49 would be a cent too much, and four of 25.48 three cents short. The result therefore reads: 3 people pay 25.49, 1 person pays 25.48. Those four payments come to exactly 101.95.

## Rounding to whole amounts

Paying in cash is easier in round numbers, so there are two ways to round, both upwards:

- Round the total up turns 101.95 into 102.00.
- Round each share up asks all four people for 26.00. That makes 104.00, so the tip becomes 17.60.

The extra always goes to the tip, and Tip after rounding shows what you are really leaving. In the second case it is 20.37%, not 18%. With more people the jump gets bigger: rounding ten shares up can add almost ten to the tip.

## When people did not have the same

By what each had is for the table where one person drank water and another had the steak. Type what each person ordered, then the tax and any charge the whole table shares. The tip is worked out on the orders, and tax and tip are then divided in the same proportion as the food.

For example, three people order 10, 20 and 30, with 6 of tax and a 20% tip. Tax and tip together are 18, which is 30% of the food, so they pay 13, 26 and 39. Put a shared starter in by adding a part of its price to each person who ate it.

## Before or after tax?

Restaurants in some countries print tax as a separate line. If you want to tip on the food alone, put that figure in Tax in the bill. On a bill of 108 with 8 of tax, 20% comes to 20.00 rather than 21.60. Leave the box empty where menu prices already include tax.

Look for a service charge as well. If the restaurant has already added one, set the tip to 0 and use the page only to split. It has no opinion on how much is right to leave, because that depends on the country and the service.`,
	features: [
		"Splits to the exact cent and says how many people pay the higher amount",
		"Rounds up the total or each share and shows the tip percentage that results",
		"Divides a bill by what each of up to 20 people ordered, with tax and tip in proportion",
		"Can leave tax out of the amount the tip is based on",
		"One-tap tips of 10, 15, 18, 20 and 25%, or any figure you type",
		"Works in any currency with hundredths, because no symbol is assumed",
	],
	howToUse: {
		name: "How to split a bill with a tip",
		steps: [
			{ name: "Pick a way to split", text: "Stay on Split evenly, or open By what each had if the orders were very different." },
			{ name: "Enter the bill", text: "Type the Bill amount and the Number of people, or each person's order on the second tab." },
			{ name: "Set the tip", text: "Tap a percentage or type one in Tip (%)." },
			{ name: "Round if you like", text: "Under Rounding choose Round the total up or Round each share up to get whole amounts." },
			{ name: "Read the shares", text: "Result shows what each person pays, followed by the tip and the total." },
		],
	},
	faqs: [
		{ question: "How do I work out a 20% tip in my head?", answer: "Move the decimal point one place to the left and double it. On 64.00 that is 6.40, then 12.80." },
		{ question: "How do you split a bill three ways when it does not divide?", answer: "Someone pays a cent more. For 100.00 between three, one person pays 33.34 and two pay 33.33." },
		{ question: "Should the tip be based on the total before or after tax?", answer: "Either is common, and the gap is small. Fill in Tax in the bill to use the amount before tax, or leave it empty to tip on the whole bill." },
		{ question: "How do I split a bill fairly when one person had less?", answer: "Use By what each had. Each person pays for their own order plus a share of tax and tip that matches its size, so a smaller order also carries a smaller tip." },
		{ question: "Can I use it to split a bill without a tip?", answer: "Yes. Set Tip (%) to 0 and only the bill is divided." },
		{ question: "Does it work for yen or other currencies without cents?", answer: "The split is worked out to two decimals. For yen, choose Round each share up so that everyone gets a whole number." },
	],
	seoDescription: "Work out the tip and split the bill to the cent, evenly or by what each person ordered. Round shares up and see the tip percentage you end up leaving.",
};

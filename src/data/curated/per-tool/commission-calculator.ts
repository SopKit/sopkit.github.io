import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Commission is sales multiplied by the rate: 8% of 12,000 is 960. The calculator does that, adds base pay if you have it, and handles plans where the rate rises with your sales.

## How a tiered plan pays

In most tiered plans the higher rate applies only to the part of your sales above the limit. Suppose the plan pays 5% up to 25,000, 8% from there to 60,000 and 10% beyond, and you sell 80,000:

- The first 25,000 earn 1,250
- The next 35,000 earn 2,800
- The last 20,000 earn 2,000

The commission is 6,050, an average of 7.56%. It is not 10% of 80,000, which would be 8,000. Some companies do pay the top rate on everything once you pass the limit (a "retroactive" plan). If yours does, use One rate and type the top rate.

## What do I have to sell?

Under One rate there is a box for the total pay you want. With a base of 1,800 and 6% commission, a month of 6,000 needs sales of 70,000. If you sold 46,000 so far, you stand at 4,560.

## Read your plan before you trust the number

Two people with the same rate can be paid very differently, depending on what counts as a sale:

- Revenue or margin: 10% of the margin on a 1,000 sale with 300 margin is 30, not 100
- Before or after discounts, returns and tax
- When it counts: at the order, at the invoice, or when the customer pays

Enter the amount your plan is based on. If it is margin, put the margin in the sales box.

The result is before income tax. Commission is taxed as pay, and in some countries more is withheld in the month you receive it.`,
	features: [
		"Single rate with optional base pay",
		"Three-tier plan with the amount earned in each tier",
		"Average rate over all your sales",
		"Sales needed to reach a chosen income",
		"Result changes while you type, in any currency",
	],
	howToUse: {
		name: "How to calculate commission",
		steps: [
			{ name: "Choose the plan type", text: "One rate, or Tiered rates if your percentage rises with sales." },
			{ name: "Enter sales and rates", text: "For tiers, give the sales amount at which the first and second tier end." },
			{ name: "Add base pay", text: "Leave it empty if you work on commission only." },
			{ name: "Set a goal", text: "Under One rate, Total pay you want shows the sales you need." },
		],
	},
	faqs: [
		{ question: "How do I work out the rate from a commission I received?", answer: "Divide the commission by the sales and multiply by 100. 450 on 9,000 is 5%." },
		{ question: "Is commission calculated before or after tax on the sale?", answer: "Usually on the price without VAT, GST or sales tax. Your contract decides." },
		{ question: "My plan has only two tiers. What do I enter?", answer: "Use the same rate for the second tier and above it. The third line then simply continues the second." },
		{ question: "How is an agent's split worked out?", answer: "First take the commission on the sale, then use that amount as sales with your share as the rate. 3% of 400,000 is 12,000, and a 60% share is 7,200." },
		{ question: "What about a draw against commission?", answer: "Subtract the advance yourself. If you drew 2,000 and earned 2,760, the payout is 760." },
	],
	seoDescription: "Work out sales commission with one rate or three tiers, add base pay, see your average rate and find the sales you need for the income you want.",
};

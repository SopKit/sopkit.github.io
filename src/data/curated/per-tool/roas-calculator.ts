import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `ROAS is the revenue your ads brought in divided by what they cost. 3,500 in sales from 1,000 of ads is 3.5x, or 350%. Add your gross margin and the calculator also tells you if those ads made money, which the ratio alone cannot.

## The same 3.5x, good and bad

A shop with a 40% margin keeps 1,400 of the 3,500 after paying for the goods. The ads cost 1,000, so 400 is left. Its break-even point is 2.5x.

A second shop has the same campaign but a margin of 25%. It keeps 875 and loses 125. It would need 4x only to get its money back.

Break-even ROAS is 100 divided by the margin in percent. Work it out once, write it down, and judge every campaign against it.

## Setting a target

Your target must sit above break-even, since rent, salaries and profit come out of the difference. If you want 10% of revenue left after ads and your margin is 40%, ads may take 30% of revenue, which is a target of 3.33x. The two other tabs use a target: 1,000 of spend at 4x must bring 4,000, and 12,000 of expected revenue at 4x allows 3,000 of ads.

## Where the revenue figure comes from

Ad platforms report the sales they believe they caused. Two platforms may both claim one order, and both count people who would have bought anyway. Add up what each platform reports and compare it with your real sales now and then. Many shops also track total revenue divided by total ad spend, because no platform can inflate that.

Returns matter as well. If a fifth of orders come back, take them out of the revenue first.`,
	features: [
		"ROAS as a ratio and as a percentage",
		"Break-even ROAS from your gross margin",
		"Profit or loss after ad spend",
		"Revenue needed for a target",
		"Highest ad spend a target allows",
	],
	howToUse: {
		name: "How to calculate ROAS",
		steps: [
			{ name: "Enter Revenue from ads and Ad spend", text: "Use the same period, and leave out sales tax." },
			{ name: "Add your Gross margin", text: "What is left of 100 in sales after goods, shipping and payment fees." },
			{ name: "Compare ROAS with break-even", text: "Below it the campaign loses money even though sales arrive." },
			{ name: "Plan the next campaign", text: "Revenue for a target and Highest spend work from the ROAS you aim for." },
		],
	},
	faqs: [
		{ question: "What is the difference between ROAS and ROI?", answer: "ROAS compares revenue with ad cost. ROI compares profit with all costs, so a campaign can have a high ROAS and a negative ROI." },
		{ question: "Is 4x a good ROAS?", answer: "At a 50% margin it is comfortable, because break-even is 2x. At a 20% margin it loses money." },
		{ question: "Should agency fees count as ad spend?", answer: "Leave them out when you compare campaigns, and put them in when you decide if advertising pays at all." },
		{ question: "Why does my ROAS drop when I spend more?", answer: "The first money reaches the people most likely to buy. Look at what the extra spend brought, not only at the average." },
		{ question: "Can I use it for subscriptions?", answer: "Yes, if you decide which revenue to count: the first payment, or what a customer pays over a year. The second makes most campaigns look better." },
	],
	seoDescription: "Divide ad revenue by ad spend to get ROAS, then use your margin to see the break-even point and the profit or loss that is left after the ads.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Cost per click is what you spent divided by the clicks you got. 500 spent on 2,000 clicks is 0.25 a click. The other tabs work out how many clicks a budget buys and the highest price per click you can afford.

## Start from the sale, not from the click

Whether 0.60 is cheap depends on what happens after the click. Suppose you can pay at most 20 to win one sale and 3 of 100 visitors buy. Then 20 × 3% = 0.60 is your ceiling, and at that price each sale costs you exactly 20. Everything below it is profit you keep. The Highest bid tab does this sum.

It also shows where to work. If the market price is 0.90, you can lower the cost only a little, but if 4.5% of visitors buy instead of 3%, 0.90 becomes affordable.

## What a budget buys

750 at 0.60 a click is 1,250 clicks. At a conversion rate of 2.5% that is about 31 sales. Test campaigns fail most often because the budget pays for 40 clicks, and 40 clicks prove nothing.

## Average, maximum and effective CPC

- Average CPC is spend divided by clicks. This page calculates that one.
- Maximum CPC is the bid you set. In an auction you usually pay less than it.
- Effective CPC is used when you paid another way, for example per thousand views. Divide the bill by the clicks and you can compare it with search ads.

Very cheap clicks are shown in full: 3 spent on 4,200 clicks appears as 0.000714 and not as 0.00.`,
	features: [
		"Average cost per click for any currency",
		"Cost per conversion if you know the conversion rate",
		"Clicks you can buy with a budget",
		"Highest bid that still pays for a sale",
		"No rounding of tiny costs to zero",
	],
	howToUse: {
		name: "How to calculate CPC",
		steps: [
			{ name: "Fill in Ad spend and Clicks", text: "Use the totals of the same period from your ads account." },
			{ name: "Add the conversion rate", text: "Optional. It turns the click price into the price of a sale or lead." },
			{ name: "Check your limit", text: "Open Highest bid and enter the most you can pay for one sale." },
			{ name: "Test a budget", text: "Clicks for a budget shows if the money buys enough clicks to learn from." },
		],
	},
	faqs: [
		{ question: "How is CPC different from CPM?", answer: "CPC charges for clicks, CPM for a thousand views. With a CTR of 2%, a CPM of 10 equals a CPC of 0.50." },
		{ question: "Why did my cost per click rise?", answer: "More advertisers in the auction, a season such as December, or an ad that fewer people click. Ad systems reward ads that get clicked." },
		{ question: "Should invalid clicks be counted?", answer: "Use the clicks you were billed for. Large ad networks filter invalid ones and leave them off the bill." },
		{ question: "Is tax part of the CPC?", answer: "Take spend without tax if you can reclaim it, and with tax if you cannot." },
		{ question: "How do I get CPC from CPM and CTR?", answer: "Divide the CPM by 10 times the CTR in percent. A CPM of 6 with a CTR of 1.5% is 6 / 15 = 0.40." },
	],
	seoDescription: "Work out cost per click from spend and clicks, the clicks a budget buys, and the highest bid that still makes money at your conversion rate.",
};

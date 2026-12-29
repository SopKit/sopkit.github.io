import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `CPM is the price of 1,000 ad impressions. Divide what the campaign cost by the number of impressions and multiply by 1,000: 500 spent on 125,000 impressions is a CPM of 4.00. The M stands for mille, Latin for thousand, not for million.

This page solves the sum from any side. Leave it on CPM if you have the bill, open Cost to price a booking, or open Impressions to see how far a budget goes.

## Planning a buy

A newsletter offers a banner at a CPM of 12 and expects 40,000 opens. In the Cost tab that is 480. If you only have 300 to spend, the Impressions tab says it buys 25,000. Ask what the seller counts before you compare offers. An ad that was served, an ad that was at least half on screen and an opened email are three different things, and the loosest count gives the lowest CPM.

## A cheap thousand can be a costly click

CPM says what you paid to be shown, nothing more. Add the clicks and two more lines appear. With 1,250 clicks the campaign above has a click-through rate of 1% and a cost per click of 0.40. Now take a second site at a CPM of 2.00 with the same 125,000 impressions and 250 clicks. It is half the price per thousand, yet each click costs 1.00.

The link between the figures is CPM = cost per click × click-through rate × 1,000. So 0.40 × 0.01 × 1,000 gives 4.00 again. That is how to turn a cost-per-click offer into a CPM and compare the two.

## The same sum from the publisher's side

If you run the site, put your ad earnings in Total cost. With ad impressions below it, the result is what is often called eCPM. With page views instead it is page RPM, which is higher when a page carries several ads. The arithmetic is identical; only the thing being counted changes, so never compare one with the other.

Everything has to be in one currency. No typical CPM is shown here, because prices swing with country, season, format and audience, and an average would mislead more often than it helped.`,
	features: [
		"Finds the CPM, the cost or the impressions from the other two",
		"Adds click-through rate and cost per click when you enter clicks",
		"Reads large numbers with commas, such as 1,250,000",
		"Keeps four decimals for very small prices",
		"Points out impossible input, such as more clicks than impressions",
	],
	howToUse: {
		name: "How to calculate CPM",
		steps: [
			{ name: "Choose what to find", text: "CPM, Cost or Impressions, in the tabs at the top." },
			{ name: "Enter the two known figures", text: "For the CPM that is Total cost and Impressions." },
			{ name: "Add clicks if you have them", text: "Clicks, optional gives the click-through rate and the cost per click." },
			{ name: "Compare placements", text: "Change the figures for each placement and note the results side by side." },
		],
	},
	faqs: [
		{ question: "What does a CPM of 5 mean?", answer: "You pay 5 for every 1,000 times the ad is shown. A million impressions would cost 5,000." },
		{ question: "How do I work out impressions from budget and CPM?", answer: "Divide the budget by the CPM and multiply by 1,000. A budget of 300 at a CPM of 12 buys 25,000." },
		{ question: "What is the difference between CPM and CPC?", answer: "With CPM you pay for the ad being shown, with CPC only when somebody clicks. Entering clicks here gives you both for the same campaign." },
		{ question: "Is CPM the same as RPM?", answer: "The formula is the same, but RPM is usually earnings per 1,000 page views, and CPM is cost per 1,000 ad impressions." },
		{ question: "Is a lower CPM always better?", answer: "No. Low prices often come with ads that are rarely seen or clicked. Look at the cost per click or per sale as well." },
	],
	seoDescription: "Work out CPM from cost and impressions, or the cost or impressions from a CPM. Add clicks to see click-through rate and cost per click as well.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `AdSense income is page views times page RPM divided by 1,000, where page RPM is what a thousand page views earned you. With 50,000 page views a month and a page RPM of $4, that is $200 a month or $2,400 a year.

## If you already run ads

Take the page RPM from your AdSense report and stay on From page RPM. Google defines it as estimated earnings ÷ page views × 1,000, so 15 cents from 25 page views is an RPM of $6. It already contains everything that is hard to guess: how many ads load, who sees them, what they pay and Google's share.

Use at least a full month. A single good day, or the weeks before Christmas when advertisers spend more, will make the year look better than it is.

## If the site has no ads yet

From clicks builds an RPM out of four assumptions. Three ads on a page, 90% of the requests filled, one click for every hundred ads shown and 20 cents a click give 3 × 0.9 × 0.01 × $0.20 × 1,000 = $5.40. Change one figure and watch the total: halving the click rate halves the income, and so does halving the pay per click.

The figures loaded there are placeholders and not market averages. Nobody can give you an honest average, since a page about insurance for readers in the United States and a page of song lyrics for readers in India may differ many times over.

## Clicks are no longer what Google pays for

AdSense for content now pays by impression, that is, for ads shown. Google passes on 80% of what is left after the advertiser's buying platform took its fee, and says that comes to about 68% of the spend when the ad was bought through Google Ads. A click rate and a price per click still describe what an audience is worth, but your report counts impressions.

## What the estimate leaves out

- Visitors with ad blockers. Their views are in your analytics but earn nothing. If the page views come from another program than AdSense, expect a gap.
- Invalid traffic. Google takes back income from accidental and artificial clicks.
- Tax and currency. The amount is before tax, and choosing another currency changes the symbol without converting anything.
- The payment threshold. A small balance is carried over until it reaches the minimum for your currency.

The table under the inputs runs the sum in reverse: at an RPM of $4, an income of $1,000 a month takes 250,000 page views, about 8,220 a day.`,
	features: [
		"Works from the page RPM in your own report, or from ads, fill rate, click rate and income per click",
		"Shows the month, twelve months and an average day that fit together",
		"Lists the page views needed for four income goals at your RPM",
		"Rupee, dollar, euro and pound with the usual digit grouping",
		"Rejects negative and impossible rates instead of calculating with them",
	],
	howToUse: {
		name: "How to estimate AdSense income",
		steps: [
			{ name: "Choose the method", text: "From page RPM if you have a report, From clicks if you do not." },
			{ name: "Enter your traffic", text: "Type Page views a month. Page views are not the same as visitors." },
			{ name: "Enter the rate", text: "Fill in Page RPM, or the four figures of the click method." },
			{ name: "Plan with the table", text: "Page views you would need shows what each income goal takes." },
		],
	},
	faqs: [
		{ question: "How much does AdSense pay for 1,000 views?", answer: "That is your page RPM, and it depends on topic, country and season. Only a report from your own site can answer it." },
		{ question: "What is the difference between RPM and CPM?", answer: "CPM is what an advertiser pays for a thousand ads. Page RPM is what you receive for a thousand page views, after Google's share and over all ads on the page." },
		{ question: "What share does Google keep?", answer: "Google states that publishers get 80% after the advertiser platform's fee, which is about 68% overall for ads bought through Google Ads." },
		{ question: "Why is my real income lower?", answer: "Usually because of ad blockers, unfilled requests, visitors from countries with lower prices, or page views counted by a different program." },
		{ question: "Does it work for YouTube?", answer: "No. YouTube has its own revenue shares and counts video views. Use the YouTube money calculator for that." },
	],
	seoDescription: "Estimate AdSense income from page views and your page RPM, or from clicks if you have no ads yet. See the month, the year and the traffic you need.",
};

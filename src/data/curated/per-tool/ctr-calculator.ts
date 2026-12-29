import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `CTR, or click-through rate, is clicks divided by impressions times 100. An ad shown 9,000 times with 180 clicks has a CTR of 2%. Two more tabs answer the reverse questions: how many clicks to expect, and how many impressions you need.

## Reading the number

A CTR tells you how well a title, picture or subject line fits the people who see it. It says nothing about what they do afterwards. A headline that promises too much gets clicks and no sales, so read CTR and conversion rate together.

Position explains more than wording. A first result in search gets many times the clicks of a result further down, with the same text. When your CTR falls, look first whether your average position fell.

## Estimates for a plan

- 42,000 impressions at 3.1% should bring about 1,302 clicks
- 1,000 clicks at 0.8% need 125,000 impressions

Use the CTR of your own last campaign. Averages from articles mix brands, countries and years.

## The same word in different reports

- Search ads: clicks on the ad per time it was shown
- Google Search Console: clicks from results per impression, where an impression can be a result far down the page that nobody scrolled to
- Email: clicks per delivered mail. The similar "click-to-open rate" divides by opened mails and is always higher
- Social media: some reports count every click, including "see more" and likes. Use link clicks if you want visitors

Before you compare two numbers, check that both were counted the same way.`,
	features: [
		"CTR from clicks and impressions",
		"Expected clicks from a planned number of impressions",
		"Impressions needed for a click goal",
		"Small rates keep their digits, so 0.012% does not become 0.01%",
		"Hint when clicks are higher than impressions",
	],
	howToUse: {
		name: "How to calculate CTR",
		steps: [
			{ name: "Copy both numbers from one report", text: "Same campaign, same dates." },
			{ name: "Type Clicks and Impressions", text: "The rate and the impressions per click appear at once." },
			{ name: "Switch tabs to plan", text: "Enter a CTR (%) you have reached before, not one you hope for." },
		],
	},
	faqs: [
		{ question: "How do I calculate CTR in a spreadsheet?", answer: "With clicks in A2 and impressions in B2, use =A2/B2 and format the cell as a percentage." },
		{ question: "Is a higher CTR always better?", answer: "No. In paid search every click costs money, so clicks from people who will not buy make a campaign worse." },
		{ question: "What CTR is normal?", answer: "Search ads often reach several percent, display banners stay well under 1%. Your own history is the better yardstick." },
		{ question: "Can I average the CTR of several ads?", answer: "Add all clicks and all impressions first, then divide. The plain average gives a tiny ad the same weight as a big one." },
		{ question: "Why is my organic CTR falling while clicks stay the same?", answer: "You probably appear for more searches, in lower positions. More impressions with equal clicks lower the rate without any harm." },
	],
	seoDescription: "Calculate click-through rate from clicks and impressions, or work backwards to the clicks a campaign will bring and the impressions a goal needs.",
};

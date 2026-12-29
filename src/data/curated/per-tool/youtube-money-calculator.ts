import type { ManualToolContent } from "../../tool-manual-content";

// Shares: support.google.com/youtube/answer/72902. RPM and CPM: support.google.com/youtube/answer/9314357.
// Entry conditions: support.google.com/youtube/answer/72857.
// Published RPM spread: air.io/en/air-data-findings/youtube-monetization-statistics-2026 (300 channels, May 2025 to May 2026).
export const content: ManualToolContent = {
	whatItIs: `Enter the views and a low and a high RPM, and the calculator shows the range a channel would earn in a day, a month and a year. It gives a range on purpose: views alone do not fix the income, and YouTube publishes no table of what a view is worth.

RPM is the money a creator keeps for 1,000 views, after YouTube's part. So the sum is short: views divided by 1,000, times RPM. With 250,000 views a month and an RPM between $1 and $5, the result is $250 to $1,250 a month, or $3,000 to $15,000 a year.

## Which RPM to type in

If the channel already earns, open YouTube Studio, then Analytics, then Revenue. Use the lowest and the highest month of the last year. That beats every published average.

If it does not earn yet, treat any number as a guess, including the $1 and $5 this page starts with. The best public evidence we found is from AIR Media-Tech, a company that manages channels. In the accounts of 300 of its channels the middle value was $2.30 for long videos between May 2025 and May 2026. Education and science had a middle value of $10.22, gaming $2.05, and videos made for children $0.33. Within education alone, the middle half of the channels ran from $2.31 to $19.50. A subject narrows the range a little and no more.

Shorts are a different business. The same company measured $0.02 to $1.48 for 1,000 views, so choose Shorts in the list before you type a view count from the Shorts feed. A million Shorts views at $0.05 to $0.30 is $50 to $300.

## Starting from a CPM

CPM is what the advertiser pays, before YouTube's share, and only for plays that show an ad. Many "highest paying topics" lists quote CPM, which is why they look so generous. The From CPM tab turns it into RPM: it multiplies by the share of views with an ad, then by 55%, the part YouTube pays out for ads on the watch page.

Take a playback-based CPM of $4 to $12 with ads on half of the views. The RPM is then $1.10 to $3.30, and 250,000 views bring $275 to $825.

## What the figure leaves out

- A channel earns from ads only after YouTube accepts it. The conditions are 1,000 subscribers plus either 4,000 watch hours in 365 days or 10 million Shorts views in 90 days.
- Tax is not taken off.
- Sponsors, your own shop and affiliate links are not in a CPM. Your RPM in Studio does include members, Super Chat and Premium.
- Advertisers spend more before the end of the year than in January, so one month is a poor guide to twelve.

The box Views for a goal runs the sum backwards. To earn $500 a month at $1 to $5 you need between 100,000 and 500,000 views, every month.`,
	features: [
		"Always a low and a high figure, for a day, a month, a year or one video",
		"Separate starting amounts for long videos and Shorts",
		"From CPM tab that takes off YouTube's 45% and the views without ads",
		"Reads 10,000, 250k and 1.5M",
		"Works out how many views a month a goal needs",
		"Dollar, rupee, euro or pound sign; amounts are not converted",
	],
	howToUse: {
		name: "How to estimate YouTube earnings",
		steps: [
			{ name: "Enter Views", text: "Say under These are whether the number is for a month, a day or one video." },
			{ name: "Pick the Kind of video", text: "Long videos and Shorts pay very different amounts for a view." },
			{ name: "Type a low and a high RPM", text: "Take them from Analytics, Revenue in YouTube Studio when you can." },
			{ name: "Read the Estimated range", text: "Plan with the low figure. Copy the estimate also copies the RPM it assumed." },
		],
	},
	faqs: [
		{ question: "How much does YouTube pay for 1,000 views?", answer: "That number is your RPM, and it differs by channel. In one company's data for 300 channels the middle value was $2.30 for long videos, with subjects from $0.33 to $10.22." },
		{ question: "How much is 1 million views worth?", answer: "One thousand times your RPM. At $1 to $5 that is $1,000 to $5,000 for long videos. At $0.05 to $0.30 for Shorts it is $50 to $300." },
		{ question: "What is the difference between CPM and RPM?", answer: "CPM is what advertisers pay for 1,000 ad showings. RPM is what you keep for 1,000 views, counted over all views, also those without an ad." },
		{ question: "Can I look up what somebody else's channel earns?", answer: "No. Income is private. You can enter another channel's views here, but the RPM would be your guess." },
		{ question: "Do views count before I am in the Partner Program?", answer: "They earn no ad money and are not paid later. They do count towards the watch hours or Shorts views you need to apply." },
		{ question: "Why does the calculator not know RPM by country?", answer: "YouTube does not publish it. Viewers in places where advertisers pay more do raise the figure, and your own Studio shows the effect." },
	],
	seoDescription: "Turn views into a range of YouTube earnings from a low and a high RPM or CPM. Shorts have their own rates, and every assumption is shown.",
};

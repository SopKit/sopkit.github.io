import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Conversion rate is conversions divided by visitors. 145 orders from 3,500 visitors is 4.14%. Next to the rate this calculator gives the range the true value probably lies in, because a rate from a small number of visitors can mislead you.

## Why the range matters

145 out of 3,500 gives a range of 3.53% to 4.85%. Now look at a new page with 6 orders from 150 visitors: 4%, nearly the same rate, but the range runs from 1.85% to 8.45%. You know very little about that page yet. The range is a 95% Wilson interval, a standard method that also behaves well with few conversions.

## Testing one page against another

Say version A got 145 orders from 3,500 visitors and version B got 182 from 3,480. B converts 26.2% better (5.23% against 4.14%), and the Compare two tab says the difference is clear at the 95% level.

Two habits spoil such tests. The first is to look every day and stop when the answer turns to Yes, which finds winners that do not exist. Fix the number of visitors before you start. The second is to run A this week and B next week, since pay day, weather and ads change people more than a button does.

## Planning traffic

If you convert 4.14% and want 250 orders, you need about 6,039 visitors. Multiply by your cost per visitor to see if the plan is affordable. When you enter the money spent, the page shows the cost per conversion too: 870 spent for 145 orders is 6.00 each.

## Count the same thing every time

Visitors, sessions and clicks give three different rates for one shop, as one person may come back several times. None is wrong. Choose one, write it down, and compare only like with like. A conversion can be an order, a signup, a call or a download, as long as you define it once.`,
	features: [
		"Rate with a 95% likely range",
		"Cost per conversion when you add the spend",
		"Visitors needed for a goal",
		"Two versions compared with a significance check",
		"Warning when the numbers are too small to trust",
	],
	howToUse: {
		name: "How to calculate a conversion rate",
		steps: [
			{ name: "Enter Conversions and Visitors", text: "Take both from the same dates and the same page or campaign." },
			{ name: "Read the likely range", text: "If it is wide, wait for more visitors before you decide anything." },
			{ name: "Plan or compare", text: "Visitors needed works backwards from a goal. Compare two checks an A/B test." },
		],
	},
	faqs: [
		{ question: "What is a good conversion rate?", answer: "Compare with your own past first. Online shops are often between 1% and 4%, while a signup page for people who came on purpose can pass 20%." },
		{ question: "Can the rate be above 100%?", answer: "Not per visitor. If your conversions outnumber your visitors, you are counting repeat orders; count sessions or buyers instead." },
		{ question: "What does the 95% level mean?", answer: "If both versions really worked the same, a gap this large would appear in fewer than 5 of 100 tests." },
		{ question: "Which test does Compare two use?", answer: "A two-sided z-test for two proportions with a pooled rate. It suits samples with at least a handful of conversions on each side." },
		{ question: "How do I raise a low rate?", answer: "Look at where people leave. A slow page, a surprise delivery fee and a long form are cheaper to fix than buying more visitors." },
	],
	seoDescription: "Divide conversions by visitors and see the likely range, cost per conversion and visitors needed. Compare two versions of a page for a clear winner.",
};

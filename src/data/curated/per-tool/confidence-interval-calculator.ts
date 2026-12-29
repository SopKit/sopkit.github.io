import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A confidence interval gives the range of values for a population average or percentage that fit your sample. Enter the mean, standard deviation and sample size, choose a level from 80% to 99.9%, and read the lower and upper end. A sample of 30 with mean 50 and standard deviation 5 has a 95% interval from 48.133 to 51.867.

## Working through that example

- Standard error: 5 ÷ √30 = 0.9129
- Critical t value for 29 degrees of freedom: 2.0452
- Margin of error: 2.0452 × 0.9129 = 1.867
- Interval: 50 ± 1.867

The panel shows the same steps for your figures.

## t or z?

Nearly always t. When the standard deviation was calculated from the same sample, it is itself an estimate, and the t distribution makes the interval a bit wider to allow for that. The z version, with the familiar 1.96, is meant for the rare case where the spread of the whole population is known, for instance from years of factory records.

With 30 values the difference is small, 1.867 against 1.789. With 5 values it is large: t is 2.776, so using 1.96 would make the interval about 30% too narrow. From a few hundred values on, the two agree to two digits.

## Percentages and surveys

The Proportion tab is for yes-or-no data. If 520 of 1,000 people say yes, the 95% interval runs from 48.90% to 55.08%. It includes 50%, so this poll does not show a majority.

Two methods are given. The Wilson interval is the main result because it also works for small samples and for shares near 0% or 100%. The textbook formula, p ± z√(p(1 − p)/n), is listed under it for coursework. With 0 defects in 20 parts the textbook version claims 0% to 0%, which is clearly too sure of itself. Wilson says up to 16.11%.

## What 95% does and does not mean

The 95% describes the method. If you took many samples and made an interval from each, about 95 in 100 of those intervals would contain the true value. It does not mean that 95% of the individual measurements lie inside, which is a question for the standard deviation.

A higher level gives a wider interval. To make it narrower without giving up confidence you need more data, and four times as much for half the margin.

No formula repairs a biased sample. The interval covers random variation only, not people who did not answer or a scale that reads too high. For small samples of clearly skewed data the t interval is only approximate.`,
	features: [
		"Intervals for a mean and for a proportion",
		"t interval for a sample standard deviation, z interval for a known one",
		"Six confidence levels: 80, 90, 95, 98, 99 and 99.9%",
		"Wilson score and textbook intervals for percentages",
		"Standard error, critical value and margin of error written out",
		"Estimates the sample size that would halve the margin",
	],
	howToUse: {
		name: "How to find a confidence interval",
		steps: [
			{ name: "Choose Mean or Proportion", text: "Mean is for measurements, Proportion for counts of yes and no." },
			{ name: "Enter the sample figures", text: "For a mean: Sample mean, Standard deviation and Sample size (n). For a proportion: Number with the trait and Sample size (n)." },
			{ name: "Set the Confidence level", text: "95% is the usual choice in reports. Medicine and engineering often ask for 99%." },
			{ name: "Check where the standard deviation comes from", text: "Leave This sample (t interval) unless the population value is really known." },
		],
	},
	faqs: [
		{ question: "What is the z value for 95% confidence?", answer: "1.96, or 1.959964 with more digits. For 90% it is 1.645 and for 99% it is 2.576." },
		{ question: "I only have raw numbers. What now?", answer: "Get the mean and the sample standard deviation first. The standard deviation calculator on this site gives both, along with the count to use as n." },
		{ question: "What does it mean if two intervals overlap?", answer: "Less than people think. Two averages can differ significantly even though their 95% intervals overlap a little, so test the difference itself if the decision matters." },
		{ question: "What if the interval contains 0?", answer: "If you are estimating a difference or a change, no effect at all is among the values that fit the data at that level." },
		{ question: "Is the margin of error the full width?", answer: "No, it is half of it: the distance from the middle to either end." },
		{ question: "How large should my sample be?", answer: "For a mean, square z × standard deviation ÷ wanted margin and round up. A standard deviation of 15 and a margin of 3 at 95% need 97 people." },
	],
	seoDescription: "Find a confidence interval for a mean (t or z) or a proportion (Wilson and textbook formula) at 80% to 99.9%, with the margin of error worked out.",
};

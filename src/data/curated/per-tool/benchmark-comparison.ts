import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Compare two series of time measurements, for example a program before and after a change. You get the median, mean, P95, smallest and largest value of both and the change in percent.

## Example

Before: 510, 480, 520, 505, 507. After: 420, 400, 435, 405, 412. The medians are 507 and 412, so the new version needs 18.7 percent less time.

## Why the median counts

Single runs are slowed down by other programs, by the first loading of files or by the clean-up of memory. Such outliers pull the mean, and the median hardly notices them. For the question "is it faster?", compare medians. For "how bad is it for the unlucky ones?", look at P95.

## Is the difference real?

Look at the smallest and largest values. In the example, the slowest new run, 435, is faster than the fastest old one, 480. That is clear. If the two ranges overlap widely and the change is 2 percent, you have measured noise.

- Take at least ten runs of each, better thirty
- Drop the first run if the program has to warm up
- Close other programs, and plug in a laptop
- Alternate old and new, because a computer gets slower as it heats up

For a firm answer, use a program that repeats the runs and computes confidence intervals, such as hyperfine for commands or Google Benchmark for C++.

The unit does not matter. Milliseconds in both fields, or seconds in both, give the same percentage.`,
	features: [
		"Median, mean, P95, minimum and maximum",
		"Change of the median in percent",
		"Any number of runs",
		"Works with every unit of time",
		"Result as JSON",
	],
	howToUse: {
		name: "How to compare two benchmarks",
		steps: [
			{ name: "Measure the old version", text: "Enter its times under Baseline durations." },
			{ name: "Measure the new one", text: "Enter them under Comparison durations." },
			{ name: "Run it", text: "Press Run Benchmark Comparison." },
			{ name: "Read the change", text: "A negative percentage means faster." },
		],
	},
	faqs: [
		{ question: "Do both series need the same number of runs?", answer: "No." },
		{ question: "What does -18.7 percent mean as a factor?", answer: "507 divided by 412 is 1.23, so the new version is 1.23 times as fast." },
		{ question: "Can I compare throughput, such as requests per second?", answer: "Yes, but then a positive percentage is the better one." },
		{ question: "Why is P95 close to the maximum?", answer: "With few runs, there is hardly anything between them. It says more from about 50 runs on." },
	],
	seoDescription: "Compare two series of benchmark times: median, mean, P95, minimum and maximum, and the change in percent, with advice on noise.",
};

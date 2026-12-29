import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste a list of numbers and this calculator gives both standard deviations side by side: the sample value, which divides by n − 1, and the population value, which divides by n. Under them come the mean, the variances, the standard error and, for lists of up to 30 values, every step of the sum.

## Sample or population?

Look at where the numbers came from.

- You measured everyone or everything you care about, such as all 24 pupils in one class whose marks you want to describe. Use the population value, written σ.
- You measured some and want to say something about the rest, such as 40 bottles from a production run. Use the sample value, written s.

Most coursework, lab reports and surveys need the sample value. Dividing by n − 1 makes the result a little larger, which corrects for the fact that a sample usually misses the extremes. The gap matters for short lists and fades for long ones: with 8 numbers it is about 7%, with 100 it is half a percent.

## A full example

Take 2, 4, 4, 4, 5, 5, 7, 9.

- The sum is 40 and there are 8 values, so the mean is 5.
- The distances from the mean are −3, −1, −1, −1, 0, 0, 2 and 4. Squared, they are 9, 1, 1, 1, 0, 0, 4 and 16.
- Those squares add up to 32.
- Population: 32 ÷ 8 = 4, and √4 = 2.
- Sample: 32 ÷ 7 = 4.571, and √4.571 = 2.138.

The Working box prints the same lines for your own list, so you can hand in more than a final number or find the step where your own sum went wrong.

## Reading the answer

A standard deviation is in the same unit as the data. Marks with a mean of 70 and a standard deviation of 5 sit close together, and with 15 they are spread out. For data shaped like a bell curve, about 68% of values fall within one standard deviation of the mean and about 95% within two. Skewed data, such as incomes or waiting times, does not follow that rule.

The coefficient of variation divides the sample deviation by the mean. It lets you compare the spread of things measured in different units, but it means nothing when the mean is near zero or when zero is an arbitrary point, as in degrees Celsius.

The standard error of the mean is a different quantity. It says how far the average of your sample may be from the true average, and it shrinks as you collect more data. The standard deviation does not.

## Accuracy and limits

Some calculators lose digits when large numbers differ only slightly. This one was tested on NIST reference data, including 1,001 values around 1,000,000.2 with a certified standard deviation of 0.1, and matches to nine decimals.

Commas separate values, so 1,250 is read as 1 and 250. Remove thousands commas first and compare Count with what you expect. Text, currency signs and percent signs stop the calculation with a message that names the entry. Grouped data with frequencies has to be written out in full.`,
	features: [
		"Shows sample and population standard deviation together",
		"Gives count, mean, sum, both variances and the standard error of the mean",
		"Prints every squared distance for lists of up to 30 numbers",
		"Takes values separated by commas, semicolons, spaces, tabs or new lines, including a spreadsheet column",
		"Names the entries it cannot read, so no value is dropped without telling you",
	],
	howToUse: {
		name: "How to calculate standard deviation",
		steps: [
			{ name: "Paste your data", text: "Put the numbers in the box labelled Numbers separated by spaces or commas. A column copied from Excel or Google Sheets works as it is." },
			{ name: "Press Calculate standard deviation", text: "The first result box shows Sample (s, n − 1) and Population (σ, n)." },
			{ name: "Pick the right one", text: "Use Sample when the numbers are part of a larger group, and Population when they are the whole group." },
			{ name: "Check Count and Working", text: "Count should match the number of values you meant to enter. Working lists the squares behind the answer." },
		],
	},
	faqs: [
		{ question: "Why do we divide by n − 1 for a sample?", answer: "The sample mean is always as close as possible to the sample itself, so the squared distances come out slightly too small. Dividing by n − 1 instead of n corrects the variance for that." },
		{ question: "Which Excel function matches this?", answer: "STDEV.S gives the sample value and STDEV.P the population value. The older STDEV is the sample version." },
		{ question: "Can standard deviation be negative?", answer: "No. It is the square root of an average of squares, so it is 0 or more. It is 0 only when all the numbers are the same." },
		{ question: "What is the difference between variance and standard deviation?", answer: "Variance is the average squared distance from the mean, in squared units. Standard deviation is its square root, back in the original unit." },
		{ question: "What happens with a single number?", answer: "The population value is 0. A sample value does not exist, because it would mean dividing by zero, and the calculator says so." },
		{ question: "Is a high standard deviation bad?", answer: "Not by itself. It means the values are spread out, which is a problem for machine parts and normal for house prices." },
	],
	seoDescription: "Paste numbers to get sample (n − 1) and population standard deviation together, with variance, mean, standard error and the working for up to 30 values.",
};

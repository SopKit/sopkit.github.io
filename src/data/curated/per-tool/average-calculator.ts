import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type or paste your numbers and the mean, median, mode and range update with every keystroke. For 7, 9, 2, 4, 8, 9 the sum is 39 and there are six numbers, so the mean is 39 ÷ 6 = 6.5. The median is 7.5, the mode is 9 and the range is 7.

## Three averages, three uses

The mean is what most people call the average: add everything up and divide by how many there are. It uses every value, and that is its weakness, because one extreme number can drag it away. Five employees who earn 30, 32, 35, 38 and 215 thousand have a mean salary of 70 thousand, which none of them earns.

The median is the middle value after sorting. In the salary example it is 35, a much better picture of a typical wage. With an even number of values there are two in the middle, and the median lies halfway between them: 7 and 8 in the first example give 7.5. House prices and incomes are usually reported this way.

The mode is the value that occurs most often. It is the only one of the three that suits shoe sizes or survey answers, where a mean of 41.37 helps nobody. A list can have several modes, and they are all shown with their count. If no value repeats, there is none.

The range is the largest value minus the smallest. It tells you how far apart the ends are, but nothing about what lies between.

## Averages of averages

Do not average two averages unless both groups have the same size. A class of 10 with a mean of 80 and a class of 30 with a mean of 60 have a combined mean of 65, not 70. Paste all the scores together, or multiply each mean by its group size, add, and divide by the total number.

The same caution applies to speeds. Driving somewhere at 40 km/h and back at 60 km/h averages 48 km/h, because the slow half takes longer.

## Entering data

Commas, semicolons, spaces, tabs and new lines all separate values, so a copied spreadsheet column works. Because a comma separates, 1,250 would be read as two numbers. Write 1250. Count is a quick way to notice this.

If an entry is not a number, such as "ninety" or "78%", the results are hidden until you fix it and the message names the entry. Skipping it silently would give you an average of the wrong list. Results are rounded to ten significant digits.`,
	features: [
		"Mean, median, mode and range at a glance, updated as you type",
		"Sum, count, smallest and largest value",
		"Shows every mode and how often it occurs",
		"Reads lists separated by commas, spaces, tabs or line breaks",
		"Points out entries that are not numbers",
		"Handles negative numbers and decimals",
	],
	howToUse: {
		name: "How to calculate an average",
		steps: [
			{ name: "Enter Your numbers", text: "Type or paste them with commas, spaces or new lines in between. The order does not matter." },
			{ name: "Compare Count", text: "Make sure it equals the number of values you meant to include." },
			{ name: "Pick the average you need", text: "Mean for most calculations, Median if a few values are extreme, Mode for the most common one." },
		],
	},
	faqs: [
		{ question: "What is the difference between mean and average?", answer: "In everyday language none. In statistics average is the wider word and can also refer to the median or the mode." },
		{ question: "How do I find the median of an even number of values?", answer: "Sort them, take the two in the middle, add these and divide by 2. For 3, 5, 8 and 12 it is (5 + 8) ÷ 2 = 6.5." },
		{ question: "Does zero count when working out an average?", answer: "Yes, a zero is a value like any other and lowers the mean. Leave it out only if it stands for missing data." },
		{ question: "Can I calculate my average mark here?", answer: "Yes, if every mark counts equally. When exams weigh more than homework you need a weighted average instead." },
		{ question: "What if two values are equally common?", answer: "Then both are modes. For 1, 2, 2, 3, 3 the result lists 2 and 3, with 2 times each." },
	],
	seoDescription: "Paste a list of numbers to get the mean, median, mode, range and sum as you type. Entries that are not numbers are pointed out, not skipped.",
};

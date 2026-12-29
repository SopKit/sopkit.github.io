import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pull all numbers out of a text and get them one per line, with their count, sum, smallest and largest value. An invoice mail with prices becomes a column you can paste into a sheet.

## Example

From "Invoice 4471 of 2026-12-30: 3 chairs at ₹1,250.50, delivery ₹12,34,567 and a credit of -400." you get 4471, 3, 1250.50, 1234567 and -400. The date is left out, because its parts are not amounts. Commas for thousands are removed, in the Indian grouping as well, so a spreadsheet understands the values.

The sum in this example is 1239891.5. It includes the invoice number 4471 and the 3 chairs, and that makes it useless here. A tool cannot know what a number means. Delete the lines that are not amounts, then add.

## Settings

Decimal sign in the text matters most. In 1.250,50 the comma is the decimal sign, as in Germany, Brazil or Indonesia. Choose Comma for such texts, or 1.250 is read as one and a quarter.

Skip dates, times and version numbers leaves out 14:30, 30/12/2026 and 2.4.1. Switch it off if you want their parts.

List each number once is good for order numbers. Keep the numbers as they are written leaves commas and zeros at the end in place, which you need for codes and for a comparison with the original.

## Not included

Number words such as "twenty", Roman numerals and fractions like ½ are not found. Phone numbers fall into pieces at their spaces. There is a separate tool for those.`,
	features: [
		"Decimals, negative numbers and Indian or western grouping",
		"Leaves out dates, times and version numbers",
		"Decimal point or decimal comma",
		"Count, sum, smallest and largest value",
		"One number per line, ready for a spreadsheet",
	],
	howToUse: {
		name: "How to extract numbers from text",
		steps: [
			{ name: "Paste the text", text: "Any length works, a mail or a whole report." },
			{ name: "Set the decimal sign", text: "Choose Point or Comma to match the text." },
			{ name: "Press Extract numbers", text: "The list and a summary appear." },
			{ name: "Copy the list", text: "Paste it into a column and delete what you do not need." },
		],
	},
	faqs: [
		{ question: "Can I get only the prices?", answer: "Not directly. Extract all numbers and delete the others, or use the regex extractor with a pattern such as ₹[\\d,.]+." },
		{ question: "Are digits inside words found, as in A4?", answer: "Yes, A4 gives 4. The tool cannot tell a name like A4 from an amount like INR500, so delete such lines." },
		{ question: "What about percentages?", answer: "15% gives 15. The sign is left out." },
		{ question: "Does it read Hindi digits?", answer: "Digits of other scripts, such as ४२, are not read as numbers. Convert them first." },
	],
	seoDescription: "Extract all numbers from a text, one per line, with sum and count. Reads 12,34,567 and 1.234,56, keeps negatives and leaves out dates and times.",
};

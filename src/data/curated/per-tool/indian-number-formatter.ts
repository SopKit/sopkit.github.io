import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `In the Indian system the first comma stands after three digits from the right and every further comma after two: 1,23,45,678 instead of 12,345,678. Type or paste a number here and you get both forms, the amount in lakh, crore, million and billion, and the words.

## The two systems side by side

- 1 lakh = 1,00,000 = 100 thousand
- 10 lakh = 10,00,000 = 1 million
- 1 crore = 1,00,00,000 = 10 million
- 100 crore = 1,00,00,00,000 = 1 billion
- 1 lakh crore = 1,00,000 crore = 1 trillion

Up to 99,999 both look the same. From one lakh on the commas move, and that is where mistakes start: people read 10,00,000 as ten million because it has two commas.

## An example

12345678 becomes 1,23,45,678 and 12,345,678. That is 1.23 crore, 123.45678 lakh or 12.35 million, and in words one crore twenty-three lakh forty-five thousand six hundred seventy-eight.

It also works in the other direction. Write 2.4 million, as in a foreign news report, and the page shows 24,00,000 or 24 lakh. Write 1.5 lakh crore, as in a budget speech, and you see 1,500,000,000,000 with all its zeros, which is 1.5 trillion.

## What you can type

Commas in either style, a ₹ or Rs. in front, a minus sign and decimals are all fine. After the number you may write thousand, lakh, crore, million, billion or trillion, or the short forms k, L, Cr, mn and bn. Up to 18 digits before the decimal point are accepted.

The number is handled as text and not as a floating-point value, so 1,23,45,67,89,01,23,45,678 keeps every digit. Spreadsheets and most calculators lose precision after about 15 digits. Only the two short forms are rounded, to two decimals. 99,99,999 is shown as 1 crore there and not as 100 lakh.

## The same commas in a spreadsheet

Excel on Windows follows the region set in the operating system. With English (India) selected there, the normal comma style groups in lakh and crore.

For a cheque or a contract, where the amount has to read "Rupees … Only", use the number to words converter instead.`,
	features: [
		"Shows Indian and western commas for the same number",
		"Understands lakh, crore, million, billion and trillion after a number",
		"Converts to lakh, crore, million and billion without rounding",
		"Writes the whole part in Indian words",
		"Keeps all digits of long numbers, up to 18 before the point",
	],
	howToUse: {
		name: "How to format a number in lakh and crore",
		steps: [
			{ name: "Enter the number", text: "Type it in Number, or press one of the examples such as 35 lakh." },
			{ name: "Pick the form", text: "Indian commas and Western commas each have a Copy button." },
			{ name: "Read the equivalents", text: "In lakh, crore and million lists the same amount in four units." },
		],
	},
	faqs: [
		{ question: "How many lakh are in a million?", answer: "Ten. One million is 10,00,000." },
		{ question: "How many zeros has a crore?", answer: "Seven: 1,00,00,000. A lakh has five." },
		{ question: "How many crore are in a billion?", answer: "One hundred." },
		{ question: "Which countries write numbers this way?", answer: "India, Pakistan, Bangladesh, Nepal and Sri Lanka use lakh and crore, though international reports from there often switch to millions." },
		{ question: "Does it convert rupees to dollars?", answer: "No. It changes the way a number is written, not its currency. The currency converter does the other job." },
		{ question: "Why does my number lose its last zeros after the point?", answer: "In the equivalents, 2.50 and 2.5 are the same number, so trailing zeros are left out." },
	],
	seoDescription: "Write any number with Indian commas and see it in lakh, crore, million and billion. Reads 35 lakh or 2.4 million and keeps every digit of long numbers.",
};

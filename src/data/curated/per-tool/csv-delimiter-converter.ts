import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Change the separator of a CSV: commas to semicolons, tabs to commas, pipes to anything else. Cells that contain the new separator get quotation marks, so no row falls apart.

## Why search and replace fails

name;price
Ada;1,50

Replace ; with , and the second row becomes Ada,1,50, which has three cells. This converter reads the table first and then writes Ada,"1,50". In the other direction it removes marks that are no longer needed.

## Which separator does a program want?

Excel follows the settings of the computer. Where the comma is the decimal sign, as in Germany, France, Brazil and Indonesia, it expects semicolons. In India, the United Kingdom and the United States, it expects commas. That is why a file from a colleague abroad opens with everything in one column.

- Databases and programming languages: comma
- Text with many commas, such as addresses: tab or pipe, which rarely occur in a text
- PostgreSQL COPY without options: tab
- Older banking and mainframe exports: pipe

A line at the very top saying sep=; makes Excel use that separator whatever the computer is set to. Other programs read it as data, so the converter does not write it.

## The rest of the file

Only separators and quotation marks change. A decimal comma stays a decimal comma, and 1,50 is not turned into 1.50. If your target needs points, change the numbers in a separate step. The line above the result names the separator that was found and the number of columns, and that is the first thing to check.`,
	features: [
		"Comma, semicolon, tab and pipe",
		"Finds the present separator by itself",
		"Puts quotation marks where they are needed",
		"Line ends as in the input, or for Windows or Unix",
		"Optional UTF-8 mark for Excel",
	],
	howToUse: {
		name: "How to change the CSV delimiter",
		steps: [
			{ name: "Open the file", text: "Or paste the table." },
			{ name: "Choose the new separator", text: "Set Output delimiter." },
			{ name: "Run it", text: "Press Run CSV Delimiter Converter." },
			{ name: "Check the columns", text: "Compare the number in the Input line with your table, then download." },
		],
	},
	faqs: [
		{ question: "How do I see which separator my file has?", answer: "Run it once. The first line of the result names it." },
		{ question: "Can I use another sign, such as a caret?", answer: "No, only the four in the list." },
		{ question: "Does Google Sheets need a certain one?", answer: "No. It finds comma, semicolon and tab on its own when you import a file." },
		{ question: "Why are there quotation marks in the result now?", answer: "Those cells contain the new separator." },
	],
	seoDescription: "Convert a CSV between comma, semicolon, tab and pipe. Cells with the new separator are quoted, and the present one is detected automatically.",
};

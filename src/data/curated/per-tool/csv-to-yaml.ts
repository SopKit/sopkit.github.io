import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert a CSV into YAML, a list with one entry per row. The column names become keys. It suits test data, configuration lists and data files for static site generators such as Jekyll and Hugo.

## The Norway problem

In older YAML, the words no, yes, on and off mean false and true. A list of country codes with NO for Norway therefore turned into false in many programs, and a time such as 12:30 into a number. The converter puts quotation marks around every text that some reader could take for something else: "no", "2026-01-05", "00123". Your data arrives as you wrote it, in PyYAML as well as in newer readers.

## Numbers and truth values

A column becomes a number column if all of its filled cells are numbers without zeros in front and with no more than 15 digits. 12 is then written without quotation marks. A column with only true and false becomes a column of truth values. Everything else is text. If your program expects text everywhere, switch the option off.

Example:

- id: 1
  name: Ada
  quantity: 12

## Empty cells

They are written as null. Check whether your program wants an empty text instead.

## Size

YAML repeats every key in each entry, so the file is much longer than the CSV. For thousands of rows, JSON Lines is read many times faster.`,
	features: [
		"One list entry per row",
		"Quotation marks around words older readers misread",
		"Keeps leading zeros and long numbers as text",
		"Real numbers and truth values on request",
		"Finds the separator by itself",
	],
	howToUse: {
		name: "How to convert CSV to YAML",
		steps: [
			{ name: "Add the rows", text: "Open a CSV or paste them." },
			{ name: "Decide about types", text: "Leave numbers as values, or switch the option off for text only." },
			{ name: "Run it", text: "Press Run CSV to YAML." },
			{ name: "Save", text: "Download table.yaml or copy the text." },
		],
	},
	faqs: [
		{ question: "Where do I put the file in Jekyll or Hugo?", answer: "In the folder _data for Jekyll and data for Hugo. The file name becomes the name of the list." },
		{ question: "Can I nest keys?", answer: "No. A CSV is flat, and so is each entry." },
		{ question: "Why are dates in quotation marks?", answer: "Some readers turn 2026-01-05 into a date object, others do not. As text, it is the same everywhere." },
		{ question: "Is JSON also YAML?", answer: "Nearly all JSON can be read as YAML 1.2." },
	],
	seoDescription: "Convert CSV to YAML with one entry per row. Words like no and on, dates and leading zeros are quoted, so every YAML reader gets the same data.",
};

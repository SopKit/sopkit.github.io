import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Join several columns of a CSV into one: first and last name into a full name, street, postcode and city into an address line. You choose the order and the text between them.

## Example

Columns to join: first and last, one per line. Text between them: a space. New column name: full name. "Ada" and "Lovelace" become "Ada Lovelace" in a new column at the end.

Lin has no last name in the sample. With Skip empty cells on, the result is "Lin" without a space behind it. Switch it off if the number of parts must be the same in every row, for example when you want to split the column again later.

## The order counts

Columns are joined in the order in which you list them, not in the order of the table. "last" above "first" with a comma and a space gives "Lovelace, Ada", the form for a sorted list.

## Things people build with it

- A key for joining two tables, from date and customer number with a hyphen between them
- A postal address on one line for a label program
- A text such as "SKU-0017" from a fixed prefix column and a number
- One search column out of title, brand and colour

If you choose a separator that also occurs in the data, you cannot take the column apart again. A pipe is a good choice when you are not sure.

By default the original columns stay. Remove the original columns drops them, and the new one is all that is left of them. Numbers are joined as text, so zeros in front are safe.`,
	features: [
		"Any number of columns in any order",
		"Your own text between the parts",
		"Skips empty cells without stray separators",
		"Originals can stay or go",
		"The new column gets the name you enter",
	],
	howToUse: {
		name: "How to merge CSV columns",
		steps: [
			{ name: "Add your table", text: "Open a CSV or paste the rows, column names first." },
			{ name: "List the columns", text: "One name on each line, in the order you want." },
			{ name: "Set the text between them", text: "A space, a comma or anything else." },
			{ name: "Run it", text: "Press Run CSV Merge Columns and look at rows with gaps." },
		],
	},
	faqs: [
		{ question: "Can I merge two CSV files with it?", answer: "No. That is a join, for which there is a separate tool." },
		{ question: "Does it add up numbers?", answer: "No. 1 and 2 become \"1 2\"." },
		{ question: "What happens if I misspell a column?", answer: "The tool stops and lists the names the table has." },
		{ question: "What is the formula for this in Excel?", answer: "=TEXTJOIN(\" \",TRUE,A2:B2), where TRUE leaves out empty cells." },
	],
	seoDescription: "Merge CSV columns into one with a separator of your choice. Any order, empty cells skipped, originals kept or removed. For names, addresses and keys.",
};

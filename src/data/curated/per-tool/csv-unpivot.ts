import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a wide CSV into a long one. Columns such as Q1, Q2 and Q3 become rows, with the old heading in one column and the value in another. The step is also called melt or wide to long.

## Example

team,Q1,Q2
Design,20,6
Engineering,14,9

With team as the column to retain:

team,quarter,amount
Design,Q1,20
Design,Q2,6
Engineering,Q1,14
Engineering,Q2,9

## Why programs like the long form

People read the wide form more easily. Databases, chart libraries and statistics programs want the long one. In it, each row is one fact, a new quarter adds rows and not a column, and "show all amounts above 10" is one simple filter. The idea is known as tidy data.

In pandas the step is called melt, in R pivot_longer, in Power Query Unpivot Columns.

## Settings

Under Columns to keep as they are, press or write the names that identify a row, one per line. That may be more than one, for example country and city. All other columns are turned into rows, so check that no total or comment column is among them. A column called Total would double your sums later.

Give the two new columns names that say what is in them. Leave out empty cells saves many rows in tables with gaps. Keep them if a gap has a meaning, such as "not measured".

A table with 100 rows and 12 months gives 1,200 rows, still a small file.`,
	features: [
		"Retains any number of columns",
		"Own names for the two new columns",
		"Can leave out empty cells",
		"Values stay exactly as they were",
		"Reads files and pasted tables",
	],
	howToUse: {
		name: "How to unpivot a CSV",
		steps: [
			{ name: "Open the wide table", text: "Or paste it with its header." },
			{ name: "List what stays", text: "Write each identifying column on its own line." },
			{ name: "Name the new columns", text: "For example quarter and amount." },
			{ name: "Run it", text: "Press Unpivot CSV and count the rows: rows times turned columns." },
		],
	},
	faqs: [
		{ question: "What is the difference from transposing?", answer: "Transposing only turns the table. Unpivoting makes one row from each value and repeats the identifying cells." },
		{ question: "Can I undo it?", answer: "Yes, with the pivot tool, if each combination occurs once." },
		{ question: "Do I have to retain a column?", answer: "You should. Without one, nobody can tell to which row a value belonged." },
		{ question: "What about two values per quarter, such as plan and actual?", answer: "Unpivot first, then split the heading column, for instance Q1_plan, at the sign between its parts." },
	],
	seoDescription: "Unpivot a CSV from wide to long: headings become values in one column. Retain any columns, name the new ones and skip empty cells.",
};

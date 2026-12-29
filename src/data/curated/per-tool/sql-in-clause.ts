import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste a column of values and get an SQL IN list: name IN ('Ada', 'Lin', 'Grace'). It saves typing quotes and commas around fifty order numbers that somebody sent you by mail.

## What goes in, what comes out

Values can stand on separate lines, as copied from a spreadsheet, or in one line with commas. Repeated values are removed, since they change nothing in the result of the query. Text in quotes puts single quotes around each value and doubles an apostrophe inside, so O'Brien becomes 'O''Brien'. Numbers writes them bare, and refuses a value that is not a number and names it, so a stray word cannot end up in the query.

Is a code such as 00420 text or a number? Ask the column. If the column is text, choose Text in quotes, or the zeros are lost and nothing matches.

## Long lists

Oracle allows 1,000 values in one IN list, or 65,535 from version 23ai on. Set Values in one IN list to 1000 and the tool writes several lists joined with OR, in brackets. Other databases have no fixed number, but a query with tens of thousands of values gets slow. A temporary table with a join is better then.

## NULL is a trap

IN never matches NULL. And NOT IN with one NULL in the list matches nothing at all, because the database cannot say that a value differs from something unknown. If you turn the result into NOT IN, make sure no empty value is in it, or use NOT EXISTS.`,
	features: [
		"Reads one value per line or values with commas",
		"Quotes for text, bare numbers for numeric columns",
		"Doubles apostrophes",
		"Removes repeated values",
		"Divides long lists for databases with a limit",
	],
	howToUse: {
		name: "How to build an IN list",
		steps: [
			{ name: "Paste the values", text: "Copy the column from your sheet or mail." },
			{ name: "Choose the kind", text: "Set Values to text or numbers, matching the type of the column." },
			{ name: "Name the column", text: "Fill in Column name, or leave it empty to get only the list." },
			{ name: "Copy", text: "Press Run and paste the line after WHERE." },
		],
	},
	faqs: [
		{ question: "How many values can an IN clause hold?", answer: "Oracle stops at 1,000 before version 23ai. PostgreSQL, MySQL, SQLite and SQL Server have no fixed count, only limits on the size of the statement." },
		{ question: "Can I use it for dates?", answer: "Yes. Choose Text in quotes and write dates as 2026-01-31." },
		{ question: "Is IN slower than several OR conditions?", answer: "No. Databases treat both the same way for short lists." },
		{ question: "Does the order of the values matter?", answer: "No. The result comes back in whatever order the database chooses, unless you add ORDER BY." },
	],
	seoDescription: "Turn a column of values into an SQL IN list with quotes and commas. Removes repeats, doubles apostrophes and divides lists longer than 1,000 values.",
};

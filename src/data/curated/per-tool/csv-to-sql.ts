import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste a CSV table and get INSERT statements. The header row gives the column names, numbers are written without quotes, and codes that only look like numbers stay text.

## What the tool decides for each column

"id,name,joined" with the rows "1,Ada,2026-01-15" and "2,Lin," gives (1, 'Ada', '2026-01-15') and (2, 'Lin', NULL). A column counts as numeric only if all of its filled cells are plain numbers. The post code 00501, a phone number and a 20-digit account number are therefore put in quotes and arrive complete.

An empty cell can mean "unknown" or "an empty text". By default it becomes NULL. Switch off Write empty cells as NULL to store '' instead. For a number column this choice matters, because '' is refused there by most databases.

## A faster way for big files

INSERT statements are good for some thousand rows, for a seed file or for a script under version control. For millions of rows every database has its own loader that reads CSV directly: COPY in PostgreSQL, LOAD DATA in MySQL, .import in SQLite and BULK INSERT in SQL Server. They are many times faster.

## Before you run it

- Look at the header. "Order ID" works as a quoted name, but you will have to write the quotes in every later query. order_id is easier to live with
- Look at decimal commas. 1,50 is text for a database, so change it to 1.50 first
- Look at dates. 05/01/2026 is read by some servers as 1 May and by others as 5 January. 2026-01-05 is safe

Add a CREATE TABLE statement proposes a type for each column, and that is a draft for you to complete with keys and limits.`,
	features: [
		"Finds the separator and reads quoted cells with commas and line breaks",
		"Numbers without quotes, codes with leading zeros as text",
		"Empty cells as NULL or as empty text",
		"Name quoting for four database families",
		"Several INSERT statements for long tables",
	],
	howToUse: {
		name: "How to convert CSV to SQL",
		steps: [
			{ name: "Paste the table", text: "Include the header row, because it gives the column names." },
			{ name: "Set the table", text: "Fill in SQL table and the quotes your database uses." },
			{ name: "Decide about empty cells", text: "Keep NULL unless the column needs an empty text." },
			{ name: "Run", text: "Press Run and save insert.sql." },
		],
	},
	faqs: [
		{ question: "Can it read a semicolon file from Excel?", answer: "Yes. Semicolons, tabs and pipes are found by themselves." },
		{ question: "Why is my number column in quotes?", answer: "At least one cell is not a plain number. Look for a currency sign, a thousands comma or a word such as n/a." },
		{ question: "Does it protect against SQL injection?", answer: "Apostrophes are doubled, so the text cannot end early. For input from strangers, still use prepared statements in your program." },
		{ question: "Which types does CREATE TABLE use?", answer: "Whole numbers, decimals, dates and text, chosen from the values in the column." },
	],
	seoDescription: "Convert CSV to SQL INSERT statements. Finds the separator, keeps 00501 as text, writes empty cells as NULL and quotes names for your database.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a JSON array into an INSERT statement. [{ "id": 1, "name": "Ada" }, { "id": 2, "name": "Lin" }] becomes one INSERT INTO "records" with two rows, ready for PostgreSQL, MySQL, SQLite or SQL Server.

## How values are written

- Text goes into single quotes, and a quote inside is doubled: O'Brien is written 'O''Brien'
- Numbers keep their digits, also when they are longer than JavaScript can count exactly
- null, and a key that is missing in one object, become NULL
- An object or list inside a record is stored as JSON text, which fits a json or text column

The columns are taken from all records and not only from the first one. If the third record has an extra key, that column exists and the other rows get NULL there.

## Quotes around names

Databases disagree about this. The standard, PostgreSQL and SQLite use "name", MySQL and MariaDB use \`name\`, SQL Server uses [name]. Choose the form of your database under Quotes around names. If you choose no quotes, a column called order or user can stop the statement, because both are reserved words.

## Large files

Rows in one INSERT divides the data. 500 rows for each statement is a safe middle. SQL Server accepts at most 1,000 rows in one VALUES list, and MySQL limits the size of a statement through max_allowed_packet. Put BEGIN; in front and COMMIT; at the end if either all rows or none should arrive.

## CREATE TABLE as a starting point

With Add a CREATE TABLE statement, the tool looks at every value of a column and proposes a type. It cannot know your keys, your limits or whether a column may be empty. Add those before you run it on a real database.

This page writes SQL for data you trust. A program that stores input from other people should use prepared statements with parameters and never join text like this.`,
	features: [
		"Columns are collected from all records",
		"Quoting for PostgreSQL, SQLite, MySQL, MariaDB and SQL Server",
		"Long numbers and apostrophes stay correct",
		"Divides large lists into several INSERT statements",
		"Can add a CREATE TABLE statement with proposed types",
	],
	howToUse: {
		name: "How to convert JSON to INSERT statements",
		steps: [
			{ name: "Paste the JSON", text: "Put an array of objects into Input." },
			{ name: "Name the table", text: "Fill in SQL table and choose the quotes of your database." },
			{ name: "Set the size", text: "Lower Rows in one INSERT for SQL Server or a small server limit." },
			{ name: "Run and test", text: "Press Run, then try the statement on a test table first." },
		],
	},
	faqs: [
		{ question: "What happens to nested objects?", answer: "They are written as JSON text into one column. To get separate columns, flatten the JSON first." },
		{ question: "Are dates converted?", answer: "They stay text in quotes, for example '2026-01-15'. All common databases accept that form for a date column." },
		{ question: "Can I convert one object instead of a list?", answer: "Put it into square brackets, so it becomes a list with one record." },
		{ question: "How are true and false written?", answer: "As TRUE and FALSE, or as 1 and 0 for SQL Server, which has no such words." },
	],
	seoDescription: "Convert a JSON array to SQL INSERT statements for PostgreSQL, MySQL, SQLite or SQL Server. Handles apostrophes, NULL, nested data and long numbers.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Written from SQLFormatterTool.tsx and src/lib/text/sql-format.ts. Results were read from the running page.
export const content: ManualToolContent = {
	whatItIs: `Paste a query that is one long line, press Format SQL once, and read it with every clause and column on its own line. After that the result follows your typing and the options.

## One long line, taken apart

select u.id, u.name from [dbo].[Users] u where u.name = N'O''Brien' /* keep me */ and u.id in (select top 5 user_id from orders)

comes out with 13 lines:

- SELECT, FROM and WHERE stand alone, and what belongs to them is indented below
- u.id and u.name have a line each, so a column is easy to add or comment out
- AND starts the second condition, which makes the conditions easy to count
- The query in brackets is indented once more, with a SELECT and a FROM of its own

The comment is still there, and the name in quotes is the same to the last character. Names of tables and columns are never changed, only the keywords.

## Which database is it for?

The square brackets and TOP 5 above belong to SQL Server, and a note says that the query was read that way. With Dialect on Detect, signs like these decide: :: and ILIKE point to PostgreSQL, AUTO_INCREMENT to MySQL, ROWNUM to Oracle. Plain SQL needs no choice. If the guess is wrong, pick one of the 14 dialects yourself.

## Queries from code

Placeholders such as ?, :id, @id and $1 are kept, and so are the marks of dbt and Jinja: {{ ref('orders') }}, {% if %} and \${id}. You can copy a query out of a program or a template and put it back afterwards.

## Things a formatter cannot do

It lays the query out. It does not know your tables, and it does not notice a misspelled word: "selec * form t" is printed without complaint, because selec could be a name. What it does notice is a quote or a bracket that is never closed, and the message gives line and column.

Stored procedures are the weak spot. Single statements inside BEGIN and END are formatted, but the nesting of IF and LOOP is not always indented as you would do it by hand. In scripts for the mysql program, the DELIMITER lines and end marks such as // are kept.

If several people work on the same queries, agree on the four options here once. Then a change in the repository shows what somebody changed and not where they pressed Enter.`,
	features: [
		"14 dialects, from PostgreSQL and MySQL to BigQuery and Snowflake",
		"Detects the dialect from typical words and signs",
		"Keywords in capitals, small letters or as typed",
		"AND and OR at the start or the end of the line",
		"Keeps comments, strings, placeholders and dbt marks",
		"Opens .sql files and saves the result",
	],
	howToUse: {
		name: "How to format an SQL query",
		steps: [
			{ name: "Paste the query", text: "Put it into SQL query, or open a .sql file of up to 20 MB." },
			{ name: "Press Format SQL", text: "This loads the formatter. Later changes update the result at once." },
			{ name: "Adjust the style", text: "Set Dialect, Indentation, Keywords, and the place of AND and OR." },
			{ name: "Take the result", text: "Use Copy SQL or Download .sql." },
		],
	},
	faqs: [
		{ question: "Does formatting change what the query returns?", answer: "No. Only spaces, line breaks and the case of keywords change, and databases ignore all three." },
		{ question: "Does it make a query faster?", answer: "No. The database reads both versions the same way. For speed, look at the plan with EXPLAIN and at the indexes." },
		{ question: "Should SQL keywords be in capitals?", answer: "It is a habit from times without coloured editors and still common. SQL itself does not care, so follow your team." },
		{ question: "Can it format several statements?", answer: "Yes. Separate them with semicolons. An empty line is put between them." },
		{ question: "Is my query sent anywhere?", answer: "No, it is formatted in your browser. Queries can still hold customer data in their conditions, so look at them before you post them in a ticket." },
	],
	seoDescription: "Turn a one-line SQL query into readable lines for 14 databases. Comments, strings and placeholders stay as they are. Unclosed quotes show line and column.",
};

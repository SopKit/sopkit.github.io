import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write an SQL query on one line without comments. That is useful for a log entry, a setting in a YAML or .env file, or a shell command where a line break would end the text.

## What is removed and what is not

Line breaks, indentation and spaces next to commas, brackets and operators go. Comments with -- and /* */ go too. Text inside quotes stays exactly as it is, including two spaces in a row or a -- in the middle of it, and so do quoted names.

Optimizer hints look like comments but change how a query runs: /*+ INDEX(...) */ in Oracle and MySQL, and /*! ... */ in MySQL. They are kept.

## Do not expect speed

A database reads a query in microseconds, and the spaces make no measurable difference. In the example on this page 105 bytes become 102, a saving of 2.9%. A long report query with deep indentation may lose a third of its size. That matters only where the text is stored or sent very often.

There is one real effect on databases with a plan cache. Some of them compare the text of the query letter by letter. If your program sends the same query with different spaces, it counts as a new one. The cure is a prepared statement and not a minifier.

## Keep the readable version

Comments are gone for good. Store the formatted query in your repository and treat the short one as a product of it. If you only have the short one, the SQL formatter brings line breaks and indentation back.`,
	features: [
		"One line without comments or needless spaces",
		"Text in quotes and quoted names stay untouched",
		"Optimizer hints are kept",
		"Shows the size before and after",
		"Works for any SQL dialect, because it does not change words",
	],
	howToUse: {
		name: "How to minify SQL",
		steps: [
			{ name: "Paste the query", text: "Put one or several statements into Input." },
			{ name: "Run it", text: "Press Run SQL Minifier." },
			{ name: "Compare the size", text: "The second result shows the saving in bytes and percent." },
			{ name: "Copy the line", text: "Paste it where you need a single line." },
		],
	},
	faqs: [
		{ question: "Does minified SQL run faster?", answer: "No. The work is in reading data, and the text of the query has no part in that." },
		{ question: "Are semicolons kept?", answer: "Yes, so several statements remain separate." },
		{ question: "Will it change capital letters?", answer: "No. Keywords and names stay as you wrote them." },
		{ question: "Can I put the result into a shell command?", answer: "Yes, but the shell has its own quotes. Put the query into double quotes only if it holds no $ and no backtick." },
	],
	seoDescription: "Write SQL on one line: removes comments, line breaks and spaces, keeps text in quotes and optimizer hints, and shows how many bytes were saved.",
};

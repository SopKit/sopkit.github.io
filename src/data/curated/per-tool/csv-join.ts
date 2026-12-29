import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Join two CSV files by a column they share, like VLOOKUP in Excel or JOIN in SQL. Orders get the names of their customers, products get their prices, without a formula.

## Three kinds of join

- Inner: only rows with a partner in both tables
- Left: all rows of the first table. Without a partner, the added cells stay empty
- Full outer: all rows of both tables

The key columns may have different names, such as id in one file and person in the other. The summary counts the rows without a partner. In the sample, "1 row of the first table found no match and was left out". Look at that number first, since a high one means that the keys do not fit together.

## When keys do not match

- Zeros in front: 0017 in one file, 17 in the other, because the second went through Excel
- Spaces and capitals: "ADA@example.com " and "ada@example.com". For these, switch on Ignore spaces and letter case in the keys
- A different column: a customer number compared with an order number

## Duplicates multiply rows

If a key occurs twice in the second table, each matching row of the first table appears twice in the result. VLOOKUP would silently take the first hit. SQL behaves like this tool. If the result has more rows than your first table and you did not expect it, remove the repeated keys from the second one, and the sums will be right again.

Both tables may use different separators. Each is read on its own.`,
	features: [
		"Inner, left and full outer join",
		"Key columns may have different names",
		"Can ignore spaces and capitals in the keys",
		"Counts the rows without a partner",
		"Two files or two pasted tables",
	],
	howToUse: {
		name: "How to join two CSV files",
		steps: [
			{ name: "Add both tables", text: "Open or paste the first and the second one." },
			{ name: "Name the keys", text: "Enter the shared column of each table." },
			{ name: "Choose the join type", text: "Left is the safe choice if no row of the first table may get lost." },
			{ name: "Run and check", text: "Press Run CSV Join and read the summary before you download joined.csv." },
		],
	},
	faqs: [
		{ question: "Which one is like VLOOKUP?", answer: "Left, apart from repeated keys." },
		{ question: "Can I join on two columns?", answer: "Merge them into one column in both files first." },
		{ question: "What if both tables have a column with the same name?", answer: "Both are kept, and the second one gets a different name." },
		{ question: "Can I join three files?", answer: "Join two, then the result with the third." },
	],
	seoDescription: "Join two CSV files by a shared column with an inner, left or full outer join. Shows how many rows found no match. Like VLOOKUP without formulas.",
};

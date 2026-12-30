import type { ManualToolContent } from "../../tool-manual-content";

// Written from DataConverter.tsx and jsonToTable in src/lib/text/convert-data.ts. Results were read from the running page.
// Sources: RFC 4180 section 2, owasp.org/www-community/attacks/CSV_Injection
export const content: ManualToolContent = {
	whatItIs: `A list of JSON objects becomes a table: one row for each object and one column for each key. Objects inside an object get columns of their own, named with a dot. The CSV appears while you type.

## The two orders on the page

{ "id": 1001, "customer": { "name": "Ada Lovelace", "city": "London" }, "total": 24.50 }
{ "id": 1002, "customer": { "name": "Lin Chen", "city": "Paris, 11e" }, "total": 80, "coupon": "MAY10" }

turn into

id,customer.name,customer.city,total,coupon
1001,Ada Lovelace,London,24.50,
1002,Lin Chen,"Paris, 11e",80,MAY10

Only the second order has a coupon, yet the column is there, with an empty cell for the first. "Paris, 11e" stands in quotes because of its comma. Cells with a quote or a line break are handled the same way, and a quote inside is doubled, as RFC 4180 describes.

## Where JSON and a table do not fit together

A list inside a record, such as "tags": ["a", "b"], has no natural place in a table. It stays in one cell as JSON: ["a","b"]. If you need a row for each tag, the data has to be reshaped before it gets here.

null and a missing key both become an empty cell. If the difference matters to you, CSV cannot carry it.

An answer such as {"total": 2, "orders": [...]} is common for APIs. When the outer object holds exactly one list of records, that list is used, and a note names it. Otherwise the whole object becomes a single row.

## Opening the result in Excel

- Accents look wrong: turn on Mark the file as UTF-8 for Excel
- Everything lands in column A: choose Semicolon. Excel follows the system's list separator, which is a semicolon in much of Europe
- Long IDs end in zeros: the CSV has all the digits, but Excel rounds after 15 when it opens the file. Import it through Data and set the column to Text

## Text that starts with an equals sign

A spreadsheet treats a cell such as =1+1 as a formula, even if a stranger typed it into a web form. The converter names the columns where such text appears. Stop formulas then puts an apostrophe in front of it. The switch is off at first because the apostrophe becomes part of the data, which is wrong for an import into a database. Negative numbers and phone numbers with a + are not touched.`,
	features: [
		"Collects columns from all records, not only the first",
		"Nested fields as columns such as customer.city, or as JSON in one cell",
		"Comma, semicolon, tab or pipe between the cells",
		"Digits of long IDs and prices such as 24.50 unchanged",
		"Finds the list inside a typical API answer",
		"Warns about text that a spreadsheet would run as a formula",
	],
	howToUse: {
		name: "How to convert JSON to CSV",
		steps: [
			{ name: "Add the JSON", text: "Paste it into JSON text or open a file of up to 25 MB." },
			{ name: "Set the table", text: "Choose the Separator, and decide if nested fields get their own columns." },
			{ name: "Read the notes", text: "They give the number of rows and columns and name repeated keys and possible formulas." },
			{ name: "Save it", text: "Press Download .csv or Copy CSV." },
		],
	},
	faqs: [
		{ question: "Can I convert a single JSON object?", answer: "Yes. It gives a header and one row." },
		{ question: "How do I convert JSON to Excel?", answer: "Make the CSV here, then use CSV to Excel for a real .xlsx file, where codes such as 00123 keep their zeros." },
		{ question: "Can I get the nested JSON back from the CSV?", answer: "Mostly. CSV to JSON has the switch Dots in names make nested objects, which turns customer.city into an object again. Empty cells do not know what they were: they come back as empty text, or as null in a number column." },
		{ question: "Why is there a column called value?", answer: "Your list holds plain values such as [1, 2, 3] and no objects, so there are no names to use." },
		{ question: "My file has one object per line. What now?", answer: "That is JSON Lines. JSON Lines to CSV reads it directly." },
	],
	seoDescription: "Turn a list of JSON objects into CSV. Nested fields get their own columns, long IDs keep all digits, and text that Excel would run as a formula is named.",
};

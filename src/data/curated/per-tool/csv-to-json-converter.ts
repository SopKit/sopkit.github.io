import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a CSV table into JSON. The first row becomes the keys, and every other row becomes an object. The separator is found automatically, so files from a European Excel with semicolons work without a setting.

## Example

"id,name,zip,price" followed by "1,Asha,00501,24.50" gives one object with "id": 1, "name": "Asha", "zip": "00501" and "price": 24.50. The zip code stays text because a number would lose its zeros. The price is a number and keeps its written form.

A column is read as numbers only if every filled cell in it is a plain number. One "n/a" in the column makes all of it text. That is on purpose: a program that reads the JSON gets one type for each key.

## Three shapes

- List of objects: the usual form for web APIs and JavaScript
- List of lists: rows without keys, much shorter for large tables
- Object by first column: the first column becomes the key, handy for settings and translations. Its values have to be unique, because an object can hold a key only once. Repeated values are listed under the result

## Nested keys

Column names with dots can build objects inside objects. "address.city" and "address.zip" then become one address with two entries. The JSON to CSV converter writes such names, so a table can go out, be edited in a spreadsheet and come back.

## Problems in real files

Excel writes strange letters if a file is read with the wrong encoding. The tool recognises UTF-8 and UTF-16 and falls back to Windows-1252, which is what older Excel versions save. Cells with line breaks are fine as long as they are in quotation marks. If a row has more cells than the header, look for a comma in a cell without quotation marks: that is the most common damage in hand-made files.`,
	features: [
		"Finds comma, semicolon, tab or pipe by itself",
		"Numbers and true/false become real values, codes such as 00501 stay text",
		"Three output shapes",
		"Column names with dots can become nested objects",
		"Reads UTF-8, UTF-16 and Windows-1252 files",
		"Copy the result or save a .json file",
	],
	howToUse: {
		name: "How to convert CSV to JSON",
		steps: [
			{ name: "Add the table", text: "Paste it into CSV text, or open a CSV file." },
			{ name: "Choose the shape", text: "Under Shape, keep List of objects unless your program needs another form." },
			{ name: "Check one record", text: "Compare one object with its row, above all codes and dates." },
			{ name: "Save", text: "Press Copy JSON or Download .json." },
		],
	},
	faqs: [
		{ question: "Are dates converted?", answer: "They stay text exactly as written, because 03/04/2026 can mean March or April." },
		{ question: "What happens to empty cells?", answer: "They stay in the object as empty values, so every object has the same keys." },
		{ question: "Can two columns have the same name?", answer: "JSON keys have to be unique, so the second one gets a number." },
		{ question: "Is there a size limit?", answer: "Files up to 25 MB. For millions of rows, JSON Lines is the better format, one object on each line." },
	],
	seoDescription: "Convert CSV to JSON with the separator found for you. Codes such as 00501 stay text, numbers stay exact, and you choose objects, lists or a keyed object.",
};

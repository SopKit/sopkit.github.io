import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `JSON is written for programs. This page strips the brackets, quotation marks and commas and leaves text a person can read, for an email, a ticket or a printout.

The sample order becomes:

- order Id: 1001
- customer: with first name: Ada and city: London below it
- items: with a hyphen in front of each article

## Three layouts

Indented outline keeps the structure. Each level moves two spaces to the right, and the entries of a list start with a hyphen. It is the best choice for reading.

One line for each value writes the full path in front: customer.city: London, items[1].count: 2. Lists count from 1 here, as people do and not as programs do. Use it to search for a value, or to compare two documents line by line in a text comparison tool.

Values only drops the names. What remains is one value per line, for example all titles and prices from a product feed, ready for a word count or a spell check.

## Small decisions it makes

Turn key names into words replaces underscores and hyphens by spaces and splits camelCase, so first_name reads first name. Turn it off if the reader needs the original keys.

null and empty lists are written as none, except in Values only, where they are left out. Line breaks inside a text are kept in the outline and become spaces in the one-line layout. Long numbers and decimals such as 1.10 are copied unchanged.

## It only goes one way

The result has no quotation marks, so nobody can tell the text "5" from the number 5 any more, and it cannot be turned back into JSON. Keep the original. If you want tidy JSON that is still JSON, the JSON formatter is the right tool, and for a table use JSON to TSV or JSON to CSV.`,
	features: [
		"Indented outline, one line per value, or values only",
		"Key names such as first_name or orderId split into words",
		"Lists numbered from 1 in the path layout",
		"Names the line and column of a JSON mistake",
		"Keeps every digit of long numbers",
		"Download as a .txt file",
	],
	howToUse: {
		name: "How to turn JSON into plain text",
		steps: [
			{ name: "Paste the JSON", text: "Use JSON text, or open a .json file up to 25 MB." },
			{ name: "Pick a layout", text: "Choose Indented outline, One line for each value or Values only under Layout." },
			{ name: "Copy the text", text: "Press Copy Text, or Download .txt." },
		],
	},
	faqs: [
		{ question: "How do I open a .json file as text?", answer: "A JSON file is already a text file, so any editor opens it. This page is for making the content easier to read." },
		{ question: "Can I get only the values of one key?", answer: "Not here. The JSONPath tester does that, for example with $..email." },
		{ question: "Why does it report an error although my program accepts the data?", answer: "Some programs allow comments, single quotes or a comma at the end. Strict JSON does not. JSON Repair can fix most of these." },
		{ question: "Does it work with one-line JSON from a log?", answer: "Yes. Spaces and line breaks in the source make no difference." },
	],
	seoDescription: "Turn JSON into readable plain text without brackets and quotes. Choose an indented outline, one line per value or the values alone, and save as .txt.",
};

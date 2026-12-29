import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against RFC 9535 (JSONPath), RFC 6901 (JSON Pointer) and the
// public JSONPath Compliance Test Suite (751 of 753 cases gave the required result).
export const content: ManualToolContent = {
	whatItIs: `A JSONPath is an address inside a JSON document: $.store.book[0].title means "the title of the first book in store". Paste JSON here and type a path to pull out every value it matches, or open List all paths to see each address the document contains and pick one.

## Finding a path when you do not know it

This is the usual problem with a large API response. In List all paths, type part of a key or a value you can see into Filter the list. Selecting a path opens it as a query.

Merge array items is on at first, so a list of 500 orders gives one line, $.orders[*].id, with "500 places" under it, instead of 500 nearly equal lines. Turn it off to get the exact index of one item.

## The syntax in seven lines

- $ is the whole document.
- .title or ['title'] takes one key. Use the bracket form for names with spaces, dots or hyphens.
- [0] is the first item and [-1] the last.
- [0:3] takes items 0, 1 and 2.
- [*] takes every item or every key.
- ..price finds price at any depth.
- [?@.price < 10] keeps the items for which the condition is true.

Conditions can use ==, !=, <, <=, >, >=, && and ||, and the functions length, count, match, search and value.

## Worked example

The sample holds three books: Dune at 9.99, Emma at 7.5 and Ulysses at 14.2. The expression $.store.book[?@.price < 10].title returns Dune and Emma. Press Copy paths and you get $.store.book[0].title and $.store.book[1].title, which shows where each answer came from.

## Same expression, different answer elsewhere

JSONPath was a blog post for years before it became a standard, RFC 9535, in February 2024, and older libraries differ from it and from each other. This page follows the standard. Three things to watch:

- Many older libraries want round brackets in a filter, [?(@.price < 10)]. Both forms work here.
- Some libraries return a single value when only one item matches. The standard always returns a list, so expect ["Dune"] and not "Dune".
- jq is another language. Its .store.book[].title has no $ and its filters are written with select.

A name that is missing is not an error. You get no matches, because the expression is valid and the document has nothing there. Check capital letters first: Title and title are different keys.

## Copying the result

Copy values gives a JSON array. Copy as lines puts one value on each line without quotes, ready for a spreadsheet column. How to write paths switches between the short form, the bracket form that the standard calls a normalized path, and JSON Pointer, which writes /store/book/0/title. The path list also downloads as CSV with the type and first value of each path.

Whole numbers too long for JavaScript, such as 20-digit IDs, keep all their digits in current browsers. If yours cannot do that, a note appears under the result.`,
	features: [
		"Runs JSONPath as RFC 9535 defines it, with filters, slices, unions, .. and the five standard functions",
		"Lists every path in the document with its type and first value, and filters that list by key or value",
		"Merges array items into one [*] path and counts how often it occurs",
		"Writes paths as $.a[0], $['a'][0] or JSON Pointer",
		"Copies matches as a JSON array, as plain lines or as paths",
		"Opens .json, .geojson, .har and .ipynb files up to 20 MB",
		"Keeps long integer IDs exact instead of rounding them",
	],
	howToUse: {
		name: "How to extract values from JSON with JSONPath",
		steps: [
			{ name: "Add the JSON", text: "Paste it over the sample, or drop a file on the area below the box. A message shows what is wrong if it does not parse." },
			{ name: "Find the path", text: "Open List all paths, type part of a name into Filter the list and select the line you want." },
			{ name: "Adjust the expression", text: "In JSONPath expression, change an index to [*] to get all items or add a condition such as [?@.active == true]." },
			{ name: "Copy the matches", text: "Use Copy values, Copy as lines or Copy paths, or Download for a JSON file." },
		],
	},
	faqs: [
		{ question: "How do I get the path of a value in JSON?", answer: "Choose List all paths and type the value into the filter. Every path that leads to it stays in the list, ready to copy." },
		{ question: "How do I write a key with a dot or space in it?", answer: "Use brackets and quotes: $['first name'] or $.hosts['example.com'].port." },
		{ question: "How do I select items where a field equals some text?", answer: "Put the text in quotes inside a filter: $.users[?@.role == 'admin'].name." },
		{ question: "Can JSONPath change the JSON?", answer: "No, it only selects. JSON Patch is the standard for changes." },
		{ question: "What is the difference between JSONPath and JSON Pointer?", answer: "A JSON Pointer names exactly one place, such as /store/book/0. A JSONPath can match many places at once and can filter. OpenAPI and JSON Schema references use pointers." },
		{ question: "How large a file can it search?", answer: "Files up to 20 MB. A search stops after 200,000 values and tells you so, and a more specific path avoids that limit." },
	],
	seoDescription: "Test a JSONPath on your own JSON and copy the matches, or list every path in the document with its type and value. Follows RFC 9535.",
};

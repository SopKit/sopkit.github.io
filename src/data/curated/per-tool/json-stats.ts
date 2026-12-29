import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `See how a JSON document is built: its size, how many values it has, how deep it goes, and how many objects, lists, texts, numbers and nulls are in it.

## The numbers

For a small order document the result is 102 bytes, 8 values, a depth of 3 and 6 different keys. In detail:

- inputBytes is the size as UTF-8, with all spaces. A Hindi letter takes three bytes
- values counts everything: objects, lists and what is in them
- maxDepth is the number of levels. {"a":{"b":1}} has two
- uniqueObjectKeys counts each name once, however often it occurs

## What they tell you

Compare the size before and after minifying. If a third disappears, the server sends spaces for nothing.

A depth above ten or so makes data hard to work with, and some parsers have a limit. A row of "null" in types shows fields nobody fills. Many different keys in a list of similar entries are suspicious: often an ID was used as a key, {"4711":{...}}, where a list would be better.

Many repeated keys are no cause for alarm. gzip and Brotli make short work of them on the way to the browser.

## Before writing a type

If you want to turn the data into a type or a table, these figures say how much work it will be. For the structure itself, use the viewer, or generate a schema from the document.

The document can be opened as a file, up to ten million characters.`,
	features: [
		"Size in bytes, count of values and depth",
		"Values by type",
		"Number of different keys",
		"Opens files up to 10 million characters",
		"Result as JSON for your notes",
	],
	howToUse: {
		name: "How to analyse a JSON document",
		steps: [
			{ name: "Add the document", text: "Open a file or paste the text." },
			{ name: "Run it", text: "Press Run JSON Statistics." },
			{ name: "Look at depth and nulls", text: "They show problems first." },
			{ name: "Compare", text: "Minify the document and run it again to see the saving." },
		],
	},
	faqs: [
		{ question: "Why is the size larger than the number of characters?", answer: "Accents, emoji and many scripts take two to four bytes in UTF-8." },
		{ question: "Does it show which key is the largest?", answer: "No. The viewer helps to find big parts." },
		{ question: "Are repeated keys in one object found?", answer: "Use the validator for that." },
		{ question: "Is my document uploaded?", answer: "No. It is counted in your browser." },
	],
	seoDescription: "Analyse a JSON document: size in bytes, number of values, depth, different keys and a count for each type. Opens files up to 10 million characters.",
};

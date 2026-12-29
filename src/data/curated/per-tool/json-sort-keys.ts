import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Put the keys of a JSON document in alphabetical order, at every level. Two files with the same content then look the same, and a comparison shows only real differences.

## Example

{"name":"Ada","id":7,"address":{"zip":"0010","city":"Oslo"}} becomes an object with address, id and name, and inside address, city comes before zip. The text "0010" keeps its zeros, and long numbers keep all digits.

## Two orders

Capitals first follows the character codes: A, B, a, b. This is what jq -S and the sort_keys setting of Python produce, so your file will match theirs.

Ignore capitals, 2 before 10 is the order people expect: a, B, item2, item10. Take this one for files that are read by hand, such as translations.

## Lists are not sorted

The order in a list has a meaning in JSON. [3, 1, 2] is a different list from [1, 2, 3], so the tool leaves lists alone and only sorts the keys of the objects inside them. If the order of a list does not matter to you, the JSON comparison tool has an option to ignore it.

## Does the order of keys matter?

Not to a JSON parser. An object is a set of pairs without an order. It matters to people, to version control and to signatures. If you want to sign or hash JSON, sorting alone is not enough, since numbers and spaces can also be written in different ways. For that purpose, there is the canonical form after RFC 8785.`,
	features: [
		"Sorts at every level, also inside lists",
		"Order by character code or as people read",
		"Indentation of 2, 4, a tab, or one line",
		"Leaves the order of lists alone",
		"Keeps long numbers and zeros",
	],
	howToUse: {
		name: "How to sort JSON keys",
		steps: [
			{ name: "Paste the document", text: "Put it into Input." },
			{ name: "Choose the order", text: "Capitals first to match other programs, the second for reading." },
			{ name: "Choose the indentation", text: "Two spaces are common." },
			{ name: "Run it", text: "Press Run JSON Sort Keys and save sorted.json." },
		],
	},
	faqs: [
		{ question: "How do I do this on the command line?", answer: "jq -S . file.json" },
		{ question: "Can I sort a list of objects by a field?", answer: "Not here. In jq: sort_by(.name)." },
		{ question: "Does sorting change the meaning?", answer: "No, except for programs that wrongly rely on the order." },
		{ question: "Can I sort only the top level?", answer: "No, all levels are sorted." },
	],
	seoDescription: "Sort JSON keys alphabetically at every level, by character code or in natural order. Lists keep their order and long numbers stay exact.",
};

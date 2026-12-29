import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Two JSON files can look different and hold the same data, for example when the keys are in another order or one file is minified. A text comparison marks all of that. This checker reads both files as data and lists only what really differs, with the path to each place.

Paste the older version on the left and the newer one on the right. The list updates while you type.

## What counts as a difference
- A field that is only on one side is added or removed.
- A field with another value is changed, and both values are shown. The text "5" and the number 5 are different.
- Key order, spaces and line breaks never count.
- 50 and 50.0 are the same number. Long IDs with 19 digits are compared digit by digit.

## The trouble with lists
By default the first item is compared with the first, the second with the second. One new item at the top then makes every later item look changed.

Two settings help. If the items are objects with an ID, enter the name of that field, for example id. Items with the same ID are then compared with each other, wherever they are. In the sample on the page, this turns seven lines into four: the plan with the ID team went from 12 to 14, and nothing else in the list changed. For lists of plain values, such as tags, turn on "Ignore the order of list items".

## Paths you can use
A path such as $.plans[1].price is written the way JSONPath does it, so you can use it in many programs and tests.`,
	features: [
		"Compares data and not text, so order of keys and spacing do not matter",
		"Added, removed and changed values with their full path",
		"Matches list items by a field such as id, or ignores their order",
		"Keeps long numbers exact and treats 1 and 1.0 as equal",
		"Names the side and the line when one of the two texts is not valid JSON",
		"Copies the whole list as plain text for a ticket or a review",
	],
	howToUse: {
		name: "How to compare two JSON files",
		steps: [
			{ name: "Paste both versions", text: "Put the older JSON into the first box and the newer one into the second." },
			{ name: "Set how lists match", text: "Enter a field such as id, or ignore the order if it has no meaning." },
			{ name: "Read the differences", text: "Each entry shows the path, the old value in red and the new value in green." },
			{ name: "Copy the list", text: "Copy list takes all differences, also those beyond the 500 that are shown." },
		],
	},
	faqs: [
		{ question: "Why are there so many differences after I added one item?", answer: "The items after it moved by one place. Enter the name of an ID field, and the checker finds each item again." },
		{ question: "Can I compare minified with indented JSON?", answer: "Yes. Both are read first, so the layout makes no difference. Indent both makes them easier to read." },
		{ question: "What happens if the ID is missing in one item or appears twice?", answer: "Then that list is compared by position, because the items cannot be paired safely." },
		{ question: "Can I get the changes as a JSON Patch?", answer: "Yes, with the JSON Patch generator on this site. It writes the steps of RFC 6902." },
		{ question: "How big can the files be?", answer: "Both are held in memory by your browser. Files of some megabytes work, and the list on the page stops at 500 entries." },
	],
	seoDescription: "Compare two JSON documents by their data and not by their text. See added, removed and changed values with paths, and match list items by an ID.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pick one value out of a JSON document with a JSON Pointer such as /roles/0. Pointers are the address format of JSON Patch, JSON Schema and OpenAPI, where they appear as #/components/schemas/User.

## How to write one

- Each step starts with a slash: /customer/address/city
- Entries of a list are counted from 0: /items/2 is the third
- A slash in a key is written as ~1, and a tilde as ~0: /a~1b reads the key a/b
- An empty pointer means the whole document

A pointer always leads to exactly one place. It has no wildcards and no conditions. If you want all prices from a list, use the JSON path tool, which understands $.items[*].price.

## The # in front

In $ref lines you see #/$defs/address. The # belongs to the web address and says "in this document". Leave it out here and start with the slash. In that form, some signs are written as percent codes too, for example %20 for a space.

## When nothing is found

The tool says that the pointer does not exist and does not return null, because null could be a real value in your data. Common reasons are a wrong capital letter, a list that has fewer entries than you think, or a list where you expected an object. Walk from the start: try /customer, then /customer/address, until the message comes.

Large numbers in the answer keep all their digits.`,
	features: [
		"Follows RFC 6901",
		"Handles ~0 and ~1",
		"Tells a missing value from null",
		"Returns objects, lists and single values",
		"Long numbers stay exact",
	],
	howToUse: {
		name: "How to test a JSON Pointer",
		steps: [
			{ name: "Paste the document", text: "Put it into the first field." },
			{ name: "Write the pointer", text: "Start with a slash and add one step per level." },
			{ name: "Run it", text: "Press Run JSON Pointer." },
			{ name: "Shorten it if it fails", text: "Remove the last step until you get a result." },
		],
	},
	faqs: [
		{ question: "What is the difference from JSONPath?", answer: "JSONPath starts with $ and can select many values. A pointer names one place." },
		{ question: "Can I use negative positions?", answer: "No. The last entry has no address of its own." },
		{ question: "What does /- mean?", answer: "The place after the last entry. It is used for adding in a JSON Patch and cannot be read." },
		{ question: "Is /a/ the same as /a?", answer: "No. /a/ asks for a key with an empty name inside a." },
	],
	seoDescription: "Test a JSON Pointer (RFC 6901) such as /items/0/name on your document. Handles ~0 and ~1 and tells a missing value from null.",
};

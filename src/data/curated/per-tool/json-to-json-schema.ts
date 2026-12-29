import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A JSON Schema describes what valid data looks like: which fields there are, what kind of value each one has and which must be present. Writing one by hand for an existing API is slow. This page makes a first version from an example.

Paste one object, or better a list with several real examples. The more it sees, the better it can tell a fixed field from an optional one.

## How it reads your example
All items of a list are read, not only the first one. From the sample on the page it finds out that:
- id is an integer, while score is a number, because one item has 9.5 and the other 8
- email and joined are texts with the formats email and date
- note is missing in one item, so it is not on the required list

When a field has different kinds of values in different items, the schema allows each of them. An empty list gives a list without a rule for its items, since there is nothing to learn from.

## What you still have to decide
An example shows what is there, not what is allowed. Add these by hand after reading the result:
- limits such as minimum, maxLength and pattern
- lists of allowed values with enum, for a field such as status
- the real type of a field that is always null in your example

The switch "Refuse fields that are not in the example" is good for your own configuration files. For an API leave it off, or every new field will break your clients.`,
	features: [
		"Draft 2020-12, draft-07 and draft-04",
		"Reads every item of a list to find optional fields and mixed types",
		"Tells integers from numbers and recognises dates, email addresses, links and UUIDs",
		"Required fields and closed objects can be switched on and off",
		"Opens files up to 20 MB and saves schema.json",
	],
	howToUse: {
		name: "How to make a JSON Schema",
		steps: [
			{ name: "Add an example", text: "Paste JSON or open a file. A list with several items gives the best result." },
			{ name: "Choose the version", text: "Take the draft that your validator knows. Draft-07 is the most widely supported." },
			{ name: "Set the rules", text: "Decide about required fields, unknown fields and formats." },
			{ name: "Copy and complete it", text: "Copy the schema, then add limits and allowed values." },
		],
	},
	faqs: [
		{ question: "Which draft should I choose?", answer: "Draft 2020-12 is the newest and the one that OpenAPI 3.1 uses. Many libraries and editors still expect draft-07." },
		{ question: "Can I use it in OpenAPI 3.0?", answer: "Only with changes. OpenAPI 3.0 has its own form, with nullable in place of the type null." },
		{ question: "Is a date checked by the format alone?", answer: "Often not. Many validators treat format as a remark until you turn the check on, for example with ajv-formats." },
		{ question: "How do I test the result?", answer: "Put the schema and some data into the JSON Schema validator on this site. It lists each fault in a sentence." },
	],
	seoDescription: "Turn example JSON into a JSON Schema for draft 2020-12, 07 or 04. Every list item is read, so optional fields, mixed types and formats are found.",
};

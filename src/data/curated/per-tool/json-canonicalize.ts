import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write a JSON document in its canonical form after RFC 8785. The same data always gives the same bytes, so it can be signed, hashed or used as a key for a cache.

## The problem

{"a":1,"b":2} and { "b": 2, "a": 1.0 } mean the same. Their SHA-256 values have nothing in common. A signature made over one of them fails on the other, though nobody changed the data. RFC 8785, known as JCS, settles one way of writing for everybody:

- No spaces and no line breaks
- Keys sorted by their UTF-16 code units, at every level. "10" comes before "2"
- Numbers as JavaScript prints them: 1.0 becomes 1, 1e21 becomes 1e+21, -0 becomes 0
- Texts with as few escape codes as possible

Lists keep their order, because it has a meaning.

## Long numbers lose digits

The standard treats every number as a double with about 16 digits. 12345678901234567890 turns into 12345678901234567000. The tool follows the rule and lists each number this happens to. Send long IDs as text, and nothing is lost.

## What is refused

A key that occurs twice in one object, comments, a comma at the end, and half of an emoji pair. A document with one of these has no canonical form.

## Signing in practice

Canonicalise first, then hash the UTF-8 bytes of the result. The receiver does the same with the data he got and compares. Do not store the canonical text as your only copy if people have to read it. Libraries exist for most languages, so use this page to check that yours agrees.`,
	features: [
		"Follows RFC 8785 (JCS)",
		"Sorts keys at every level",
		"One fixed form for numbers and texts",
		"Lists numbers that lose digits",
		"Refuses repeated keys",
	],
	howToUse: {
		name: "How to canonicalise JSON",
		steps: [
			{ name: "Paste the document", text: "Any layout will do." },
			{ name: "Run it", text: "Press Run JSON Canonicalizer." },
			{ name: "Check the note", text: "If numbers were rounded, send them as text instead." },
			{ name: "Hash it", text: "Copy the line without adding a line break and put it into the hash generator." },
		],
	},
	faqs: [
		{ question: "Is sorting the keys not enough?", answer: "No. 1.0 and 1, or é and \\u00e9, would still differ." },
		{ question: "Why does \"10\" come before \"2\"?", answer: "Keys are compared as text, and 1 comes before 2." },
		{ question: "Is this the same as minified JSON?", answer: "No. Minifying removes spaces only." },
		{ question: "Which systems use it?", answer: "Among others, some digital credentials and audit logs. Check the specification you work with, since other canonical forms exist." },
	],
	seoDescription: "Canonicalise JSON after RFC 8785 (JCS) for signatures and hashes: sorted keys, fixed number format, no spaces, with a warning for rounded numbers.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste a web address or only its query and see every parameter on its own line, decoded. "?q=red+shoes&size=7&size=8" shows q as red shoes and size with two values. The second result is the same as JSON.

## What decoding means

A query can hold only a small set of characters. Everything else is written as a percent sign with two hexadecimal digits. %20 and + are spaces, %26 is an ampersand that belongs to the value, %E0%A4%B9 is the Hindi letter ह. Reading such a line by eye is slow, and looking for one wrong value in a login link with fifteen parameters is slower.

## Repeated names

size=7&size=8 is allowed, and there is no rule for what it means. PHP keeps the last value unless the name ends in [], Express and Django can give a list, and a Java servlet returns the first. In the JSON here, a repeated name becomes a list, so nothing is hidden. If your program shows only one of two filters, this is the place to look.

## An address inside an address

Login pages carry the way back as a parameter, for example redirect_uri=https%3A%2F%2Fexample.com%2Fdone%3Fid%3D5. After decoding, you see a complete address with its own question mark. Copy that value and parse it again to see the next layer.

If a value still shows %20 after decoding, it was encoded twice. That is a mistake in the program that built the link.

Be careful with links that contain a token, code or session parameter. They can let someone into an account. This page decodes them in your browser, but do not paste them into a chat.`,
	features: [
		"Accepts a full address, a query with or without the question mark",
		"Decodes percent codes and plus signs",
		"Shows repeated names as a list",
		"Gives readable lines and JSON",
		"Ignores the part after #",
	],
	howToUse: {
		name: "How to read a query string",
		steps: [
			{ name: "Paste the address", text: "The whole link is fine, the part before the question mark is ignored." },
			{ name: "Run it", text: "Press Run Query String Parser." },
			{ name: "Find the parameter", text: "Read the lines, or copy the JSON into your notes." },
			{ name: "Look deeper", text: "Parse a value again if it is itself an address." },
		],
	},
	faqs: [
		{ question: "What is a query string?", answer: "The part of a web address after the question mark, made of name=value pairs with & between them." },
		{ question: "Are parameter names case-sensitive?", answer: "Yes. Page=2 and page=2 are different names to a program." },
		{ question: "What does a parameter without = mean?", answer: "An empty value. Many programs treat its presence as \"yes\"." },
		{ question: "How long can a query be?", answer: "The standard sets no limit, but servers often refuse a request line above 8 KB." },
	],
	seoDescription: "Split a URL query into decoded parameters. Shows repeated names as a list, reads plus signs and percent codes, and gives the result as JSON.",
};

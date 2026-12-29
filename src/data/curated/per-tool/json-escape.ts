import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn any text into a valid JSON string. Quotation marks, backslashes, line breaks and tabs get the codes JSON needs, so you can paste the text into a request, a config file or a program.

## Example

She said "hello".
Path: C:\\temp

becomes "She said \\"hello\\".\\nPath: C:\\\\temp" on one line.

## What must be escaped

JSON has few rules here. A quotation mark becomes \\", a backslash \\\\, a line break \\n, a tab \\t, and other control characters a code such as \\u0007. A slash may be written as \\/ but does not have to be. Accents, emoji and other scripts are allowed as they are, since JSON is UTF-8.

With the option for \\u codes, everything outside plain English letters is written as a code: é becomes \\u00e9, and an emoji becomes a pair, \\ud83d\\ude00. Use it for old systems that damage such characters on the way.

## When you need this by hand

- A JSON text inside another JSON text, such as the body of a webhook test. Escape the inner document first, then paste it as a value
- A certificate or a private key in an environment variable. Its line breaks have to become \\n
- A prompt or an HTML template in a config file

In a program, never build JSON by hand from pieces of text. JSON.stringify in JavaScript and json.dumps in Python do the same job without mistakes, also for input nobody expected.

If the text goes into a <script> tag of a web page, </script> inside it ends the script early. Write <\\/script> there. JSON allows that.`,
	features: [
		"Escapes quotation marks, backslashes and line breaks",
		"With or without quotation marks around the result",
		"Optional \\u codes for all other scripts",
		"Correct pairs for emoji",
		"One line, ready to paste",
	],
	howToUse: {
		name: "How to escape text for JSON",
		steps: [
			{ name: "Paste the text", text: "Line breaks and all." },
			{ name: "Choose the quotation marks", text: "Leave them on if you need the complete value." },
			{ name: "Run it", text: "Press Run JSON Escape." },
			{ name: "Paste it", text: "Put the result behind the colon in your JSON." },
		],
	},
	faqs: [
		{ question: "Is it the same as escaping for HTML or a URL?", answer: "No. Each has its own rules. There are separate tools for both." },
		{ question: "Do I have to escape single quotation marks?", answer: "No. JSON does not know them as a sign with a meaning." },
		{ question: "Why are there two backslashes in a row?", answer: "One is yours, and the other says that yours is meant as text." },
		{ question: "How do I get the text back?", answer: "With the JSON unescape tool." },
	],
	seoDescription: "Escape text for JSON: quotation marks, backslashes, line breaks and tabs, with optional \\u codes for accents and emoji. One line, ready to paste.",
};

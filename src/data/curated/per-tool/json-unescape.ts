import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn an escaped JSON string back into normal text. \\n becomes a line break, \\" a quotation mark and \\u0939 the letter ह. It makes log entries and nested JSON readable.

## Example

"She said \\"hello\\".\\nPath: C:\\\\temp" gives two lines:

She said "hello".
Path: C:\\temp

The outer quotation marks may be there or not. Both forms are read.

## JSON inside JSON

Logs and message queues often store a document as a text in another document, and sometimes that happens twice. You recognise it by rows of backslashes such as \\\\\\". Run the tool once for each layer. After the first run, the inner document appears. If it still starts with a quotation mark, run it again.

When you see { and " without backslashes, stop and put the text into the JSON formatter.

## When it fails

- A single backslash before a letter that has no meaning, such as \\d from a regular expression or \\U from a Windows path. In valid JSON it would be doubled. The text was probably copied from a place where one layer had been removed already
- A \\u code with fewer than four digits, because the text was cut off in the middle of it

Real line breaks and plain quotation marks in the text are accepted and stay as they are.

Emoji written as two codes, \\ud83d\\ude00, become one character. One half alone cannot be displayed.`,
	features: [
		"Reads all JSON escape codes, \\u included",
		"With or without outer quotation marks",
		"Joins the two codes of an emoji",
		"Works layer by layer on nested JSON",
		"Says what is wrong with a faulty code",
	],
	howToUse: {
		name: "How to unescape a JSON string",
		steps: [
			{ name: "Paste the string", text: "Copy it from the log or the response." },
			{ name: "Run it", text: "Press Run JSON Unescape." },
			{ name: "Look for backslashes", text: "If there are still many, run the result again." },
			{ name: "Copy or save", text: "The plain text is in text.txt." },
		],
	},
	faqs: [
		{ question: "What is the difference from decoding a URL?", answer: "A URL uses percent codes such as %20, JSON uses backslashes." },
		{ question: "Can I paste a whole JSON document?", answer: "Paste only the value in quotation marks. For a whole document, use the formatter." },
		{ question: "Does it run any code in the text?", answer: "No. It only reads characters." },
		{ question: "Why do I see a box in place of a letter?", answer: "Your font has no picture for that character. The text is still right." },
	],
	seoDescription: "Unescape a JSON string: \\n, \\\", \\\\ and \\u codes become normal text. For log entries and JSON stored inside JSON, layer by layer.",
};

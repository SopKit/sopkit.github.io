import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Fix JSON that a parser refuses: missing quotation marks and commas, single quotes, comments, commas at the end, Python words such as None, and text that was cut off. The answer of a language model in a code block works as well.

## What it repairs

{local: true, files: [1, 2,],} becomes {"local": true, "files": [1, 2]}. In more detail:

- Keys without quotation marks, and values in single or curly ones
- Missing and surplus commas
- // and /* */ comments, which are removed
- None, True and False from Python, and undefined from JavaScript
- \`\`\`json fences around the text, or a function call such as callback(...)
- Several documents one after the other, which are joined into a list
- Line breaks inside a text, which become \\n

Long numbers such as 12345678901234567890 keep all their digits.

## Guesses

A repair is a guess about what was meant. When the end is missing, brackets are closed at the place where the text stops, and the last entries are simply gone. {"items": [1,2 becomes a list of two, though there may have been a hundred. Compare the length with your source.

A quotation mark that is missing in the middle can also swallow the next key as part of a text. Read the result once before you store it.

## Better than repairing

If the same source sends broken JSON again and again, change the source. In Python, json.dumps(data) writes JSON and str(data) does not. For language models, most services have a mode that returns only valid JSON. To find a fault yourself, use the validator, which names line and column.`,
	features: [
		"Quotation marks, commas, brackets and comments",
		"Understands Python dictionaries and JavaScript objects",
		"Unwraps code fences and callback calls",
		"Joins several documents into a list",
		"Keeps long numbers exact",
	],
	howToUse: {
		name: "How to repair broken JSON",
		steps: [
			{ name: "Paste the text", text: "The whole output, fences included." },
			{ name: "Run it", text: "Press Run JSON Repair." },
			{ name: "Compare the end", text: "Make sure that no entries are missing if the source was cut off." },
			{ name: "Go on", text: "Copy the result or put it into the formatter for a clean layout." },
		],
	},
	faqs: [
		{ question: "Why is my JSON invalid in the first place?", answer: "Most often a comma after the last entry, single quotation marks or a comment. JSON allows none of them." },
		{ question: "Does it change values?", answer: "It turns None and undefined into null. Texts and numbers stay as they are." },
		{ question: "Can it recover missing data?", answer: "No. It closes what is open. What is not in the text cannot come back." },
		{ question: "Why did my sentence become a text in quotation marks?", answer: "A word without brackets is read as a JSON text, which is valid." },
	],
	seoDescription: "Repair broken JSON: single quotes, missing commas, comments, Python None and True, code fences from AI answers and text that was cut off.",
};

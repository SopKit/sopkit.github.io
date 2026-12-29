import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn JSON with comments into plain JSON. Files such as tsconfig.json and the settings of VS Code contain // notes and commas at the end, which most JSON parsers refuse.

## What is removed

- // comments up to the end of the line
- /* */ comments, also over several lines
- A comma behind the last entry of an object or a list

// inside a text is not a comment. "http://example.com" stays whole, which is where a simple search and replace goes wrong. The result is laid out again with two spaces. Long numbers are kept digit for digit.

## When something else is wrong

JSONC allows comments and nothing more. A key without quotation marks or a value in single ones is a fault here too, and you get its place: "Line 3, column 2: Unknown word or name without double quotes." For looser files, use the JSON5 converter or JSON Repair.

## Keep the original

The comments are gone in the result, and they were written for a reason. Do not overwrite your settings file with it. Use the plain version where a program needs it: in a script that calls JSON.parse, in jq, or in an upload form.

If you only want to read such a file in a script, there are parsers for the format, such as jsonc-parser for JavaScript, which VS Code itself uses.

Files with the ending .json and comments inside are the usual cause of the message "Unexpected token /". The first slash is where a strict parser gives up.`,
	features: [
		"Removes both kinds of comments",
		"Removes commas at the end",
		"Leaves // inside texts alone",
		"Names line and column of real faults",
		"Keeps long numbers exact",
	],
	howToUse: {
		name: "How to convert JSONC to JSON",
		steps: [
			{ name: "Paste the file", text: "For example your tsconfig.json." },
			{ name: "Run it", text: "Press Run JSONC to JSON." },
			{ name: "Correct a fault", text: "If a message appears, go to the line it names." },
			{ name: "Save", text: "Download result.json under a new name." },
		],
	},
	faqs: [
		{ question: "Which programs use JSONC?", answer: "VS Code, TypeScript, Deno and ESLint in its older format, among others." },
		{ question: "Is JSONC an official standard?", answer: "There is a short public description of it, but JSON itself, RFC 8259, has no comments." },
		{ question: "How can I put a note into real JSON?", answer: "Add a key such as \"_comment\". The program must ignore keys it does not know." },
		{ question: "Does it change the order of keys?", answer: "No." },
	],
	seoDescription: "Convert JSONC to JSON: removes // and /* */ comments and commas at the end, leaves web addresses in texts alone and names the line of any fault.",
};

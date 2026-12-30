import type { ManualToolContent } from "../../tool-manual-content";

// Written from JsonStudioWorkspace.tsx and src/lib/text/json-doc.ts. Results were read from the running page.
// Sources: RFC 8259 sections 4 and 6.
export const content: ManualToolContent = {
	whatItIs: `Paste JSON and press Beautify to get one entry on each line, indented by 2 spaces, 4 spaces or a tab. Minify does the opposite and puts everything on one line. The page checks the text while you type, and Beautify stays grey until the JSON is valid.

## Only the spacing changes

Most formatters read the JSON into the browser's own number type and print it again. That is where data gets lost, because the type holds about 16 digits. This one moves the pieces apart and leaves each piece as you typed it. Try this:

{"id":12345678901234567890,"price":24.50,"b":{"x":1,"x":2}}

Beautify turns it into eight lines. The 20-digit id arrives complete, the price keeps its zero, and both entries named x are still there, one step further in than b. A note under Document adds that $.b.x is repeated. JSON allows this, but programs normally keep only the last value, so it is nearly always a mistake in whatever wrote the file.

## Sorting keys

Sort keys alphabetically works at every level and helps when you compare two files, because the same data then has the same order. It takes effect with the next press of Beautify or Minify. Sorting has to read the document, so of two equal keys only the last one stays, and an escape such as \\u00e9 is written as é. Numbers keep their digits here too. Lists are not sorted, since their order can carry meaning.

## Other views of the same document

- Tree folds objects and lists. For searching and copying paths, the JSON viewer is the better page
- Table shows a list of objects as rows
- Schema drafts a JSON Schema from the example
- YAML and CSV convert it, and Export saves whichever view is open

## Log files with one object per line

Switch on JSON Lines and every line is checked and printed separately. Files ending in .jsonl or .ndjson switch it on by themselves. If a line is broken, the message names its row.

## If Beautify stays grey

Look at Status. "Line 4, column 1: There is a comma before this bracket" means the item above ends with a comma that has to go. Comments and single quotes are refused as well: they belong to JSON5 and to JavaScript. When there is more than one fault, the JSON validator lists them all at once.`,
	features: [
		"Indents with 2 spaces, 4 spaces or tabs, or writes one line",
		"Keeps every digit, trailing zero and escape as typed",
		"Sorts keys at all levels if you want it",
		"Names repeated keys and what each action does with them",
		"Reads JSON Lines, one document per line",
		"Tree, table, schema, YAML and CSV views of the same data",
	],
	howToUse: {
		name: "How to format JSON",
		steps: [
			{ name: "Add the document", text: "Paste it under Raw view, or drop a .json, .jsonl or .ndjson file on the page." },
			{ name: "Pick the layout", text: "Choose the Indentation, and turn on Sort keys alphabetically if the order should be the same every time." },
			{ name: "Press Beautify", text: "The text in the box is replaced by the indented version. Minify makes it one line again." },
			{ name: "Take it along", text: "Copy puts it on the clipboard, Export saves it as a file." },
		],
	},
	faqs: [
		{ question: "Is formatted JSON different data?", answer: "No. Spaces and line breaks between values mean nothing in JSON, so a program reads the same thing from both versions." },
		{ question: "2 spaces, 4 spaces or tabs: which is right?", answer: "The standard does not say. Two spaces are common in JavaScript projects and keep deep structures narrow. Use what the project already has, or every line shows up as changed in the next commit." },
		{ question: "How do I format JSON in VS Code or in a terminal?", answer: "In VS Code press Shift+Alt+F, or Shift+Option+F on a Mac. In a terminal, python3 -m json.tool file.json prints an indented copy." },
		{ question: "Why did another formatter change the end of my ID?", answer: "It read the ID as an ordinary number. Above 9007199254740991 not every whole number exists in that type, so the last digits become something close by." },
		{ question: "Can I keep comments in the file?", answer: "Not in JSON itself. Remove them with the JSONC to JSON tool, or keep the file as JSONC if the program that reads it accepts that." },
	],
	seoDescription: "Indent JSON with 2 or 4 spaces or tabs, sort the keys or make it one line. Long numbers stay exact, repeated keys are named, faults show line and column.",
};

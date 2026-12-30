import type { ManualToolContent } from "../../tool-manual-content";

// Written from JsonValidator.tsx and checkJson in src/lib/text/json-doc.ts. Results were read from the running page.
// Sources: RFC 8259 sections 4 and 6, ECMA-404.
export const content: ManualToolContent = {
	whatItIs: `The validator tells you whether a text is JSON, and if not, where it breaks. Every fault comes with its line, its column, a sentence about the cause and the line itself with a mark under the spot. Show jumps to that place in your text.

## What it says about a broken order

The sample on the page holds three slips, all of them common:

- Line 5, column 33. There is a comma before this bracket. The last item must not have one.
- Line 7, column 11. True is Python. JSON writes true.
- Line 8, column 9. A comma is missing before this value.

A fourth message, about line 9, is only an echo of the missing comma above it. That is normal. A reader that has lost its place stumbles again a little later, so repair the first entry and look at the list once more.

## The usual suspects

- Text copied from a Python console: single quotes, True, None
- Text that went through a word processor or a chat: curly quotes
- A list that lost its last item, but not the comma in front of it
- Windows paths. In "C:\\temp" the backslash and the t mean a tab, and "C:\\data" holds an escape that does not exist. Write two backslashes
- Real line breaks inside a string. A backslash and the letter n have to stand in their place
- Two documents one after the other. A JSON file holds one value; many values, one per line, are JSON Lines

## Valid, and still a trap

Two things pass every grammar check and cause trouble afterwards, so they are listed separately.

Repeated keys: {"name": "Asha", "name": "Ravi"} is accepted, and most programs answer Ravi without a word about Asha. RFC 8259 only says that names should be unique.

Numbers with too many digits: 9007199254740993 is a correct JSON number, but JavaScript reads it as 9007199254740992. An ID that differs by one from the real one is hard to spot. The page shows both numbers, and the cure is to send such IDs as strings.

## What a valid result does not mean

It means that a parser can read the text. Whether the right fields are there, or whether an age is a number, is a question for a schema, and the JSON Schema validator answers that one.`,
	features: [
		"Lists up to 50 faults with line and column",
		"Says the cause in plain words, such as Python's None or curly quotes",
		"Marks the spot in the line and jumps to it",
		"Points out keys that stand twice in one object",
		"Shows how a long number would be rounded",
		"Counts objects, lists, keys, values, depth and bytes of a valid text",
	],
	howToUse: {
		name: "How to check JSON",
		steps: [
			{ name: "Put the text in", text: "Paste it into JSON text or open a file of up to 30 MB. The check runs at once." },
			{ name: "Start at the top of the list", text: "Press Show next to the first fault. The place is selected in the text." },
			{ name: "Correct it there", text: "Edit the text in the box. The list is new after each change." },
			{ name: "Read the rest", text: "When it says Valid JSON, look for Repeated keys and for numbers that would be rounded." },
		],
	},
	faqs: [
		{ question: "What does \"Unexpected token\" mean?", answer: "It is the message of JavaScript for a character that cannot stand at that place. The cause is often one step earlier, such as a missing comma or quote." },
		{ question: "Are comments allowed in JSON?", answer: "No. Files such as tsconfig.json use JSONC, an extension with comments that only some programs understand." },
		{ question: "Is a single number or string valid JSON?", answer: "Yes. Since RFC 7159 a document can be any value, so 42 and \"hello\" are complete JSON texts." },
		{ question: "Can it repair the file for me?", answer: "This page only reports. JSON repair adds missing quotes and commas and turns Python words into JSON, but check its guesses." },
		{ question: "My file is fine here but an API refuses it. Why?", answer: "Then the text is JSON, but not what the API expects: a field is missing, a type is wrong or a header is not set. Compare it with the example in the API documentation." },
	],
	seoDescription: "Check JSON and see every fault with line, column and cause, such as a trailing comma or Python's None. Also finds repeated keys and numbers that get rounded.",
};

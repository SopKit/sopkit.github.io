import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Remove private values from a JSON document before you post it in a ticket or a forum. Name single places, or property names that are hidden wherever they occur.

## Two ways to choose

JSON Pointers to redact takes exact places: ["/customer/email"]. Use it when the same name is harmless elsewhere.

Exact property names takes names: ["email","phone","token"]. They are replaced at every depth, also in lists with thousands of entries. For logs and API answers, this is the safer way, since you cannot forget an entry.

Both lists are written as JSON, with square brackets and quotation marks. Everything under a chosen name is replaced, so "address" hides the street and the city together.

## Example

{"customer":{"name":"Sam","email":"sam@example.com"}} with the pointer /customer/email becomes {"customer":{"name":"Sam","email":"[redacted]"}}. The structure stays, so others can still follow your problem.

## What the tool cannot see

Private data in the middle of a text, such as "Call Sam on 98765 43210" in a note, is not found by a property name. Tokens hide in web addresses, too. Read through the result, or search it for your name.

Also think of what others can work out from the rest. An order number and a time can be enough for somebody with access to the system.

A pointer that leads nowhere is reported as a fault, so a typing mistake does not leave a value in the open. With names, check the spelling yourself: Email and email are two names.`,
	features: [
		"Hides exact places or names at any depth",
		"Your own replacement text",
		"Reports pointers that do not exist",
		"Structure of the document stays",
		"Works in your browser, nothing is sent",
	],
	howToUse: {
		name: "How to redact JSON",
		steps: [
			{ name: "Add the document", text: "Paste it or open a file." },
			{ name: "List the names", text: "For example [\"email\",\"token\"] in the field for property names." },
			{ name: "Run it", text: "Press Run JSON Redactor." },
			{ name: "Search the result", text: "Look for a value you know to be private." },
		],
	},
	faqs: [
		{ question: "Are the originals still in the result?", answer: "No. They are replaced, not hidden." },
		{ question: "Can I use patterns, such as all email addresses?", answer: "Not here. Use find and replace with a regular expression." },
		{ question: "What happens to numbers?", answer: "They are replaced by the text as well, so the type changes." },
		{ question: "Should I still change a leaked password?", answer: "Yes. If a secret was ever posted, replace it at its source." },
	],
	seoDescription: "Redact JSON before sharing it: hide values by JSON Pointer or by property name at any depth. The structure stays and nothing is uploaded.",
};

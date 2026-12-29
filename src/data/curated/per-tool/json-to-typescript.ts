import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `An API answers with JSON, and your TypeScript code should know its shape. This page reads an example and writes the types: one for the outer object and one for each object inside it.

The names of the inner types come from the fields. A field called customer gives Customer, and a list called items gives Item.

## What it finds out from the example
All items of a list are compared with each other. In the sample on the page one item has the field gift and the other has note, so both are written with a question mark:
- sku: string and count: number are in both items
- gift?: boolean and note?: string are in one of them
- tags: (string | number)[] stands for a list with two kinds of values

Field names that are not valid in TypeScript, such as first-name, get quotes.

## What an example cannot tell
A field that is null in your example gives the type null, which is rarely what you want. Turn on "Write unknown for fields that are always null", or paste an example in which the field has a value. A list with nothing in it gives unknown[].

Dates arrive in JSON as text, so they are typed as string. Turn them into a Date in your code after reading them.

Types are also gone when the program runs. They help you while you write, but they do not check what the server really sends. For that you need a check at run time, for example with a JSON Schema.`,
	features: [
		"interface or type, with or without export",
		"Optional fields and mixed types found by reading every item of a list",
		"A choice between null and unknown for fields that are always null",
		"readonly for fields and lists if you want it",
		"Your own name for the first type",
		"Opens files up to 20 MB and saves types.ts",
	],
	howToUse: {
		name: "How to turn JSON into TypeScript types",
		steps: [
			{ name: "Paste an example", text: "Take a real answer of the API, best with several items in its lists." },
			{ name: "Name the first type", text: "Enter a name such as Order. The other names come from the fields." },
			{ name: "Choose the style", text: "Pick interface or type, export, readonly and how null is written." },
			{ name: "Copy the types", text: "Copy them into your project or download types.ts." },
		],
	},
	faqs: [
		{ question: "interface or type, which one?", answer: "Both work for objects. An interface can be extended and merged, a type can also stand for unions. Follow what your project already uses." },
		{ question: "Why is a field optional although it is always there?", answer: "At least one item in the example does not have it. If the API promises the field, remove the question mark." },
		{ question: "What happens with two different objects of the same name?", answer: "The second type gets another name, so that no field is lost." },
		{ question: "Can it make classes for other languages?", answer: "The JSON code generator on this site writes models for other languages." },
		{ question: "Is my API answer sent anywhere?", answer: "No. The types are written by the page in your browser." },
	],
	seoDescription: "Paste an API answer and get TypeScript interfaces or types. Optional fields, unions and nested objects are found by reading every item of a list.",
};

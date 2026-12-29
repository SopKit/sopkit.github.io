import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Generate types from a JSON example: a struct for Go, a class for C#, Java or Kotlin, a dataclass for Python, and types for Swift, Rust, Dart, Ruby and TypeScript.

## Example

{"id":1,"title":"Browser workshop","topics":[{"name":"Images","local":true}]} gives in Go

type Root struct {
	ID     int64   \`json:"id"\`
	Title  string  \`json:"title"\`
	Topics []Topic \`json:"topics"\`
}

type Topic struct {
	Name  string \`json:"name"\`
	Local bool   \`json:"local"\`
}

The entries of a list get a type of their own, named after the key in the singular. All entries of a list are looked at. A key that is missing in some of them becomes optional.

## The example decides

The generator knows only what you show it. A price of 12 looks like a whole number, and the next one of 12.5 breaks the program. A field that is null in your example has no type at all. So paste an answer with several entries, and with as many fields filled as possible. Then go through the numbers and the optional fields by hand.

Use the documentation if the API has one. If there is an OpenAPI file, a generator made for it gives better types than any example.

## Before you paste it into a project

Set the name of the top type, for example Workshop in place of Root. Look at the names of the fields: the types keep the JSON name in a tag or an annotation where the language needs it. For TypeScript, there is also a tool with more options, such as interfaces or types.`,
	features: [
		"Ten programming languages",
		"Own types for nested objects",
		"Optional fields when a key is missing in some entries",
		"Your own name for the top type",
		"Runs in your browser",
	],
	howToUse: {
		name: "How to generate code from JSON",
		steps: [
			{ name: "Paste an example", text: "A real answer with several entries." },
			{ name: "Choose the language", text: "Set Programming language." },
			{ name: "Name the type", text: "Enter a word in the singular, such as Order." },
			{ name: "Run it", text: "Press Run JSON Code Generator and copy the code." },
		],
	},
	faqs: [
		{ question: "Why is a number an int64 in Go?", answer: "It is the safe choice for IDs. Change it to int if you know the range." },
		{ question: "Do I need a library for the result?", answer: "For Go and TypeScript, no. Kotlin, Java and others may need a JSON library to read the data." },
		{ question: "Why does a field have no useful type?", answer: "It was null or an empty list in the example." },
		{ question: "Is my data sent to a server?", answer: "No." },
	],
	seoDescription: "Generate types from JSON for Go, C#, Java, Kotlin, Python, Swift, Rust, Dart, Ruby or TypeScript. Nested objects get their own type.",
};

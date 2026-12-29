import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Check a JSON document against a JSON Schema. The result says in words what is wrong and where, for example "/age: must be at least 18, but is 16".

## Reading the result

Every line starts with the place, written as a JSON Pointer. /roles/0 is the first entry of roles, and Document stands for the whole. Then comes the rule that is broken, with the value the schema wants and the value it found:

- Document: the key "id" is missing
- /b: must be one of "x", "y", but is "z"
- /mail: is not a valid email: "x"
- /extra: is not listed in the schema, and extra entries are not allowed

With anyOf, the reasons for each choice are listed one after another. Only one of the choices has to be met, so correct the one you meant. The same list is available as a JSON file, with the place of each rule in the schema.

## Which draft

The drafts 2020-12, 2019-09, 7 and 4 are supported. If the schema has a $schema line, that line decides, and the setting is ignored. Without it, choose the draft your program uses. The draft matters: definitions became $defs, and a list in items has another meaning since 2020-12.

If the schema itself is faulty, for instance "type": "strin", the tool names the place and does not check the document.

## Common surprises

Without required, a missing key is no fault. Without additionalProperties: false, a misspelled key is no fault either. A schema of {} accepts everything. And format, such as email or date, is only checked by some programs. Here it is checked.

$ref works inside the schema. References to other files or addresses are not loaded.`,
	features: [
		"Drafts 2020-12, 2019-09, 7 and 4",
		"Faults as sentences with the place in the document",
		"Checks formats such as email, date and uri",
		"Finds faults in the schema itself",
		"List of faults as JSON",
	],
	howToUse: {
		name: "How to validate JSON against a schema",
		steps: [
			{ name: "Paste the document", text: "The JSON you want to check goes into Input." },
			{ name: "Paste the schema", text: "Put it into JSON Schema." },
			{ name: "Choose the draft", text: "Only needed if the schema has no $schema line." },
			{ name: "Run it", text: "Press Run JSON Schema Validator and correct the faults from top to bottom." },
		],
	},
	faqs: [
		{ question: "Where do I get a schema for my data?", answer: "Generate a first one from an example with the JSON to JSON Schema tool and make it stricter by hand." },
		{ question: "Is OpenAPI supported?", answer: "Schemas from OpenAPI 3.1 are JSON Schema 2020-12 and can be pasted one at a time. Version 3.0 differs in some points, such as nullable." },
		{ question: "Why is my date accepted as a text?", answer: "JSON has no date type. Add \"format\": \"date\" to the schema." },
		{ question: "Can it check very long numbers?", answer: "No. Numbers a computer would round are refused with a message." },
	],
	seoDescription: "Validate JSON against a JSON Schema (2020-12, 2019-09, 7 or 4). Faults are named in plain words with the place in the document and the expected value.",
};

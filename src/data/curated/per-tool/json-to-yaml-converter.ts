import type { ManualToolContent } from "../../tool-manual-content";

// Written from DataConverter.tsx and jsonToYaml in src/lib/text/convert-data.ts. Results were read from the running page.
// Sources: yaml.org/spec/1.2.2 (chapter 10, core schema), yaml.org/type/bool.html (YAML 1.1)
export const content: ManualToolContent = {
	whatItIs: `Paste JSON and get YAML with the same data, indented by 2 or 4 spaces. Quotation marks are left out where YAML allows it and kept where the value would turn into something else.

## Why some words keep their quotes

YAML guesses the type of a value from its look. Older parsers, PyYAML among them, read no as false, so the country code of Norway disappears from a list of countries. A build number 012 can turn into the octal number 10, and the version 1.10 into 1.1. This is what the converter writes:

- "country": "no" becomes country: "no"
- "code": "012" becomes code: "012"
- "date": "2026-12-30" becomes date: "2026-12-30"
- "version": "1.10" becomes version: "1.10"
- "time": "12:30" becomes time: "12:30"
- "on": "off" becomes "on": "off"

The last line shows that names are protected as well. A real JSON number such as 1.10 is written without quotes and keeps its zero.

If another program is even stricter, Put every text in double quotes removes all doubt.

## Texts, lists and empty values

A text with line breaks is written as a block after a | sign, so a certificate or a script stays readable. A text with a colon or a # gets quotes, because a colon with a space would start a new entry and a # would start a comment. An empty list is written as [], an empty object as {} and null as null.

IDs with 20 digits arrive complete.

## Before you use the file

JSON is nearly always valid YAML already, so a program that wants YAML often accepts the JSON file as it is. The conversion is worth it when people will read and edit the file.

- YAML can hold comments, JSON cannot. Add yours after converting, and do not generate the file again over them
- Indent with spaces. A tab at the start of a line is an error in YAML
- Repeated blocks are written out in full. Anchors and aliases are for you to add by hand

If a key stands twice in one object, YAML has no way to keep both. The last value wins, and a note names the key with its line.`,
	features: [
		"Quotes for no, yes, on, off, 012, 1.10, dates and times",
		"Also protects key names, such as on in a workflow file",
		"Multi-line text as a readable block",
		"Long numbers without rounding",
		"2 or 4 spaces, with a switch for quotes around every text",
		"Line and column if the JSON is broken",
	],
	howToUse: {
		name: "How to convert JSON to YAML",
		steps: [
			{ name: "Paste the JSON", text: "Or drop a .json file on the page. The YAML appears below." },
			{ name: "Choose the indentation", text: "Two spaces are the custom in most YAML files." },
			{ name: "Decide about quotes", text: "Leave Put every text in double quotes off for normal use." },
			{ name: "Save", text: "Copy YAML or download a .yaml file." },
		],
	},
	faqs: [
		{ question: "Should the file end in .yaml or .yml?", answer: "Both are in use, and the YAML project recommends .yaml. Some programs look for one exact name, so check theirs." },
		{ question: "Can I use the result for Docker Compose or Kubernetes?", answer: "Yes, if the JSON has the fields these programs expect. The converter changes the notation and does not check the content." },
		{ question: "Why is \"on\" in quotes at the start of a line?", answer: "Without them a YAML 1.1 parser would read the name as true. A program that looks for on finds it in both spellings." },
		{ question: "Does the order of the keys stay?", answer: "Yes, they come out in the order of the JSON text." },
		{ question: "How do I convert it back?", answer: "Use YAML to JSON. Comments are lost on that way, because JSON has no place for them." },
	],
	seoDescription: "Turn JSON into readable YAML for config files. Words such as no and on, codes such as 012, dates and 1.10 keep their quotes, so no parser misreads them.",
};

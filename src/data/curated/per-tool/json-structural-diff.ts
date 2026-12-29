import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Compare two JSON documents and get the difference as a JSON Patch after RFC 6902. The result is a list of steps that turns the first document into the second, ready for the HTTP method PATCH.

## Example

If "editor" is added to the list roles, the patch is

[{"op":"add","path":"/roles/2","value":"editor"}]

op is the kind of step: add, remove or replace. path is the place, written as a JSON Pointer. Spaces, line breaks and the order of keys do not count as differences.

## What it is good for

- Sending only the changes to an API that accepts application/json-patch+json, such as Kubernetes
- Writing a log of who changed what in a configuration
- Moving a change from a test system to the live one, where the rest of the document differs
- A test that says exactly which value is not as expected

## Lists

Entries are compared by position. If you take away the first of three entries, the patch replaces the first two and removes the last, although one step would do. The result is still right. It is only longer than necessary. If you want to see changes as a person would describe them, use the JSON comparison tool, which can match entries by an ID and shows the result in words.

Before you send a patch, try it: put the first document and the patch into the JSON Patch tool. The outcome has to equal the second document.

Numbers with more digits than a computer calculates exactly are refused, so a patch never contains a rounded ID.`,
	features: [
		"Difference as standard JSON Patch",
		"Ignores layout and the order of keys",
		"Paths as JSON Pointers",
		"Works with objects, lists and single values",
		"Refuses numbers it would have to round",
	],
	howToUse: {
		name: "How to create a JSON Patch",
		steps: [
			{ name: "Paste the old document", text: "It goes into Input." },
			{ name: "Paste the new one", text: "Put it into Changed JSON document." },
			{ name: "Create the patch", text: "Press the button below the two fields." },
			{ name: "Test the patch", text: "Apply it with the JSON Patch tool and compare." },
		],
	},
	faqs: [
		{ question: "What does an empty list mean?", answer: "The documents hold the same data." },
		{ question: "What is the difference from a merge patch?", answer: "A merge patch looks like the document itself and cannot change single list entries. A JSON Patch is a list of steps." },
		{ question: "Why are there replace steps for entries that only moved?", answer: "The comparison goes by position and does not recognise moves." },
		{ question: "Can I use the patch in reverse?", answer: "No. Swap the two documents and create a second one." },
	],
	seoDescription: "Create a JSON Patch (RFC 6902) from two JSON documents. Layout and key order are ignored, and the result can be sent with HTTP PATCH.",
};

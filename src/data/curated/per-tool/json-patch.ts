import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Apply a JSON Patch to a document and see the result. The patch is a list of steps after RFC 6902: add, remove, replace, move, copy and test.

## The six steps

- add puts a value at a path. In a list, /roles/1 inserts it there, and /roles/- adds it at the end
- remove deletes what is at the path
- replace swaps a value that must exist
- move and copy take a value from the path in from
- test compares and stops the whole patch if the value is another one

## All or nothing

The steps run in order, and each works on the result of the one before. After remove /roles/0, the old entry 1 has the number 0. That is the most common mistake in patches written by hand. Delete from the end of a list towards the start, and the numbers stay right.

If a step fails, nothing is changed, and the message names it: "Operation 2 (remove /b): the pointer does not exist." The RFC demands this, and servers behave the same way.

Start a patch with a test step if somebody else could have changed the document in the meantime. {"op":"test","path":"/version","value":7} lets the rest happen only if the version is still 7.

## Paths

A path is a JSON Pointer. It begins with a slash, and in a key, / is written as ~1 and ~ as ~0. So the annotation example.com/owner in Kubernetes is reached with /metadata/annotations/example.com~1owner.`,
	features: [
		"All six operations of RFC 6902",
		"Names the step that fails and why",
		"Changes nothing if one step fails",
		"Handles ~0 and ~1 in paths",
		"Good for testing a patch before you send it",
	],
	howToUse: {
		name: "How to apply a JSON Patch",
		steps: [
			{ name: "Paste the document", text: "The first field takes the present state." },
			{ name: "Paste the patch", text: "A list of steps in square brackets." },
			{ name: "Run it", text: "Press Run JSON Patch." },
			{ name: "Read the message", text: "If a step fails, the message gives its number." },
		],
	},
	faqs: [
		{ question: "How is it sent over HTTP?", answer: "With the method PATCH and the header Content-Type: application/json-patch+json." },
		{ question: "Can I use it with kubectl?", answer: "Yes: kubectl patch ... --type=json -p '[...]'." },
		{ question: "Does replace create a missing key?", answer: "No, it fails. add creates the key and also overwrites an existing one." },
		{ question: "How do I create a patch?", answer: "The JSON Patch generator makes one from two documents." },
	],
	seoDescription: "Apply a JSON Patch (RFC 6902) with add, remove, replace, move, copy and test. The failing step is named and nothing is changed by half.",
};

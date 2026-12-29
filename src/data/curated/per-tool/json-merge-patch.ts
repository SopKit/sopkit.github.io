import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Apply a JSON Merge Patch after RFC 7386 (now 7396). The patch looks like the document: keys in it are changed, keys with null are deleted, and everything not mentioned stays.

## Example

Document: {"name":"Ada","roles":["writer","reviewer"]}
Patch: {"roles":["reviewer"],"active":true}
Result: {"name":"Ada","roles":["reviewer"],"active":true}

Nested objects are merged level by level. {"address":{"city":"Pune"}} changes the city and leaves the street alone.

## Two things to know

Lists are always replaced as a whole. To add one entry, you have to send the full list. If two people do this at the same time, the second one wipes out the change of the first.

null means delete. So you cannot set a value to null with a merge patch. If your data uses null as a real value, take a JSON Patch, which can do both.

## Which patch for which case

The merge patch is easy to write and to read, and most APIs with PATCH mean something like it: Microsoft Graph, GitHub and Kubernetes with --type=merge work in this way. The JSON Patch is longer, reaches single list entries and can test a value first.

The official media type is application/merge-patch+json. Many APIs accept plain application/json as well.

The same idea is useful outside of HTTP. A base configuration plus a small patch for each environment is easier to maintain than three full copies. Long numbers are kept exactly as they are written. The layout is made new with two spaces per level.`,
	features: [
		"Merges nested objects level by level",
		"Deletes keys with null",
		"Replaces lists as a whole, as the RFC says",
		"Keeps long numbers exact",
		"Shows the full result at once",
	],
	howToUse: {
		name: "How to apply a merge patch",
		steps: [
			{ name: "Paste the document", text: "The present state goes into Input." },
			{ name: "Write the patch", text: "Only the keys that change." },
			{ name: "Run it", text: "Press Run JSON Merge Patch." },
			{ name: "Compare", text: "Check lists in particular, since they are replaced." },
		],
	},
	faqs: [
		{ question: "What happens if the patch is a list?", answer: "It replaces the whole document. The RFC says so." },
		{ question: "Is it the same as Object.assign?", answer: "No. Object.assign works on the top level only and does not delete." },
		{ question: "Can it delete one list entry?", answer: "No. Send the list without that entry." },
		{ question: "Is the order of keys kept?", answer: "Existing keys stay where they are, and new ones come at the end." },
	],
	seoDescription: "Apply a JSON Merge Patch (RFC 7396): changed keys are merged, null deletes, lists are replaced. See the result before you send a PATCH request.",
};

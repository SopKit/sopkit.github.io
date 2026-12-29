import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Compare two versions of a Markdown file and see which lines were added or removed. The result is a patch in the usual form, which git and other programs can read.

## Example

If "Edit images" was changed to "Edit photos" and the entry "- YAML" was added to a list, the summary says "2 added, 1 removed", and the patch shows

-Edit images
+Edit photos
 - CSV
+- YAML

A line with a minus was taken out, one with a plus came in. A changed line appears as both.

## Settings

Ignore spaces at the end of lines is on, since such spaces are mostly accidents. In Markdown, though, two spaces at the end mean a line break. Switch the option off if you use them.

Unchanged lines around each change gives context, three by default. With 0, you see only the changes. A larger number helps a reader who does not have the file at hand.

## Long paragraphs

In Markdown, a paragraph is often one long line. If one word changes, the whole paragraph is shown as removed and added. For texts like that, the text comparison marks single words and is easier to read. People who keep documentation in git often write one sentence per line for this reason. The page looks the same, and the changes are clear.

The patch can be applied to a file with git apply or patch, as long as the names in its first lines fit yours.`,
	features: [
		"Unified patch as git makes it",
		"Counts added and removed lines",
		"Can ignore spaces at line ends",
		"Context lines can be set",
		"Says so if both texts are equal",
	],
	howToUse: {
		name: "How to compare two Markdown files",
		steps: [
			{ name: "Paste the old version", text: "Put it into Original Markdown." },
			{ name: "Paste the new one", text: "Put it into Changed Markdown." },
			{ name: "Set the context", text: "Three lines are common." },
			{ name: "Press Compare", text: "Read the summary, then save changes.patch." },
		],
	},
	faqs: [
		{ question: "Does it show the formatted page?", answer: "No. It compares the source." },
		{ question: "Can I compare other files with it?", answer: "Yes, any text, for example code or CSV." },
		{ question: "How do I see single changed words?", answer: "Use the text comparison." },
		{ question: "How do I paste a patch into GitHub?", answer: "Put it between ```diff and ```, and GitHub colours the lines." },
	],
	seoDescription: "Compare two Markdown texts line by line and get a unified patch with context lines, plus a count of added and removed lines.",
};

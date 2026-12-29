import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Before a reviewed PDF goes to a client, the yellow marks and side remarks should disappear. This tool deletes comments, highlights, drawings and stamps from a PDF, or its links, or both. The page underneath is not altered.

## Three choices

- Comments and marks: notes, highlights, underlines, strike-outs, boxes, circles, lines, pen drawings, text boxes, stamps and attached-file icons.
- Links: clickable areas that lead to a website or another page. The blue words stay, they just do nothing when clicked.
- Comments, marks and links: everything above.

Form fields are never deleted, whatever you choose.

## What we saw in a test

A report with a note, a highlight, a link and a form field came out with "Removed: 1 × note, 1 × highlight" and "Kept: 1 × link, 1 × form field". A second file with 12 marks on four pages was empty afterwards. We then searched the saved file for the words of a deleted note. They were gone, not merely invisible. That is important, because comments often hold remarks that were never meant for the reader.

## If a mark does not go away

Some marks are not comments any more. When a PDF has been flattened, printed to a new PDF or scanned, a highlight is simply yellow color on the page. The tool then reports that nothing of this kind was found. The same is true of marks that were drawn in Word before the export. Go back to a version from before that step.

A watermark is normally part of the page, too, and stays.

## Not a tool for secrets on the page

If a black rectangle was drawn over a name as a comment, deleting the comments brings the name back into view. It was never protected. Try this on your own redacted files: if the text reappears, it has to be redacted properly.`,
	features: [
		"Deletes notes, highlights, drawings, stamps and text boxes",
		"Links can be removed separately or together with comments",
		"Counts what was removed and what was kept",
		"The text of deleted comments is erased from the file",
		"All pages or only those you list",
		"Form fields and their answers are safe",
	],
	howToUse: {
		name: "How to delete comments from a PDF",
		steps: [
			{ name: "Add the PDF", text: "Drop the reviewed file into the box." },
			{ name: "Limit the pages", text: "Leave the page field empty for the whole file, or write for example 3-5." },
			{ name: "Choose what goes", text: "Under Remove, pick comments, links, or both." },
			{ name: "Remove", text: "Press Remove annotations and compare the counts with what you expected." },
		],
	},
	faqs: [
		{ question: "Can I remove only the comments of one person?", answer: "No. Everything of the chosen kind goes. A full PDF program can filter comments by author." },
		{ question: "Can I keep a record of the comments first?", answer: "Yes. Export the annotations to a list, then remove them here." },
		{ question: "Are the original remarks still in the file somewhere?", answer: "No. The new file is written without them. Your own original still has them, so send the new one." },
		{ question: "Does it remove tracked changes from Word?", answer: "Only if they were exported as PDF comments. Changes that are printed in the text or the margin are part of the page." },
		{ question: "Will it take out hidden document information, too?", answer: "No. Author name, title and similar details are separate. Use a metadata tool for those." },
	],
	seoDescription: "Delete comments, highlights, drawings, stamps or links from a PDF. Their text is erased from the file, not hidden. Flattened marks cannot be removed.",
};

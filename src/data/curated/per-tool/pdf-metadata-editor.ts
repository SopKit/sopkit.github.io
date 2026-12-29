import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Before you send a PDF, look at what it says about itself. Many files carry the name of the person who wrote them, the program used, and the minute of the last change. You will not see that on any page, yet it is one click away in every reader. This editor shows those details, lets you correct them, or takes all of them out.

## Where a PDF keeps its details

There can be two places. The older one is a short list called the document information. The newer one is a block of XML called XMP. Programs that write both do not always keep them equal, and some editors change only the first. Then the old author is still there for anyone who looks in the second. This page reads both, tells you when they differ, and changes both when you save.

- Title: shown in the window or tab of many readers, and often used by search engines.
- Author, Subject and Keywords: for libraries and document systems.
- Made with and PDF producer: the programs that wrote the document and the PDF.
- Created and Last changed: shown for your information.

## Cleaning a file

We took a sample with an author, a title, two program names and two dates, and pressed Remove all metadata. The answer was "Removed: 6 entries in the document details. The page content is unchanged." A separate program found no title, author, producer or date in the new file. The tool also reads its own result back; if anything were left, you would get an error instead of a file.

## What it does not clean

- Words on the pages. If your name stands in the header, it stays.
- Names in comments. A sticky note stores who wrote it; delete or flatten comments first.
- Data inside photos, such as the place where a picture was taken.
- The file name, which often says more than the metadata.

Changing the details breaks a digital signature. For a signed contract, clean the file before it is signed, not after.`,
	features: [
		"Shows title, author, subject, keywords, programs and dates",
		"Reads and changes both places: the document information and XMP",
		"Removes everything with one button and checks the result",
		"Leaves the pages exactly as they are",
		"Points out where the two places disagree",
	],
	howToUse: {
		name: "How to view, edit or remove PDF metadata",
		steps: [
			{ name: "Open the file", text: "Drop a PDF. Its details appear in the form right away." },
			{ name: "Edit or clear", text: "Change the fields you want. A field that you leave empty is removed." },
			{ name: "Save", text: "Press Save details for your changes, or Remove all metadata for a clean copy." },
			{ name: "Download", text: "The report says what was changed. Download the new file and use it instead of the old one." },
		],
	},
	faqs: [
		{ question: "How do I see who wrote a PDF?", answer: "Open it here and read the Author field. It shows what the program filled in, often the name of the computer account, and it can be wrong or empty." },
		{ question: "Why does the browser tab show a strange title?", answer: "Readers show the title from the metadata, not the file name. Type a better one in the Title field and save." },
		{ question: "Can I change the creation date?", answer: "Not to a date of your choice. Both dates are shown, and removing all metadata deletes them." },
		{ question: "Does removing metadata make a PDF anonymous?", answer: "No. It removes the document details only. Check the text, comments, pictures and the file name too." },
		{ question: "Will other people see that I removed it?", answer: "They can see that the details are empty. The old values are not in the new file." },
		{ question: "Is the PDF uploaded to read the details?", answer: "No. The file is read in your browser, and the page does not send it anywhere." },
	],
	seoDescription: "See and change the title, author, keywords and dates of a PDF, or remove all metadata in one click. Cleans both the document information and XMP.",
};

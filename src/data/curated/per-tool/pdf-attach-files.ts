import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A PDF can carry other files inside it, much like an e-mail. This tool puts them there: the spreadsheet behind a report, the photos for an insurance claim, or the source file of a drawing. The recipient gets one file, and nothing can get lost on the way.

## How it looks to the reader

The attachments are not placed on a page. Acrobat Reader and Firefox list them in a side panel under a paper clip, and from there they can be saved. Many phone apps and mail previews show the pages only and do not mention the attachment. Write a line in the text, such as "Figures attached to this PDF", and tell people to open it on a computer.

## What we checked

We attached a PNG logo of 842 bytes to a four-page report. A second program, pdfdetach, listed one embedded file with the name logo.png. We also attached a CSV table and a text file at once. The result names every attachment it finds in the finished PDF, with its size, so you can see that all of them went in.

Files that were already attached stay. If you add one with a name that is taken, the tool stops and asks you to rename it, so nothing is overwritten without a word.

## Before you send it

- The PDF grows by about the size of the attachments. Mail services limit messages: personal Gmail accounts stop at 25 MB.
- A company mail filter may block a PDF with a program or script inside.
- Anyone who has the PDF can take the files out. If the PDF needs a password, add it afterwards with a protection tool.
- PDF/A archives have rules for attachments: only PDF/A-3 allows any file type. This tool does not turn your file into PDF/A.

If the other person only has to read the documents, merging them into one PDF is usually easier for everyone.`,
	features: [
		"Embeds one or several files of any type",
		"Keeps attachments that are already in the PDF",
		"Refuses duplicate names instead of replacing a file",
		"Lists all attachments and sizes after saving",
		"Pages, links and form fields stay as they were",
	],
	howToUse: {
		name: "How to attach a file to a PDF",
		steps: [
			{ name: "Choose the PDF", text: "Drop the document that will carry the files into the first box." },
			{ name: "Choose the attachments", text: "Add one or more files under Files to embed." },
			{ name: "Attach", text: "Press Attach files and read the list of what is stored." },
			{ name: "Test it", text: "Open the download in Acrobat Reader or Firefox and look for the paper clip." },
		],
	},
	faqs: [
		{ question: "Can I attach an Excel or Word file to a PDF?", answer: "Yes. It is stored exactly as it is and opens in Excel or Word after the reader saves it." },
		{ question: "Why can the recipient not see the attachment?", answer: "The viewer probably has no attachment panel, which is common on phones. Ask them to use Acrobat Reader or Firefox on a computer." },
		{ question: "Can I put a clickable icon on the page?", answer: "No. This adds document attachments, which appear in the side panel only." },
		{ question: "How do I get the files out again?", answer: "Save them from the side panel of your reader, or use a tool that extracts PDF attachments." },
		{ question: "Are the attachments compressed?", answer: "Yes, without loss. Text and spreadsheets in CSV shrink a lot, photos and ZIP files hardly at all." },
	],
	seoDescription: "Embed spreadsheets, photos or any other files inside a PDF. Shows what was stored. Readers find them under the paper clip; many phone apps hide them.",
};

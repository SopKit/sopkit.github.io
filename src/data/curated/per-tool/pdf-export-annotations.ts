import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Get all comments, highlights and notes out of a PDF as a list you can read, sort or paste. For a highlight you receive the marked words and the comment on them, together with the page, the author and the date.

That turns a reviewed document into a list of tasks, and a textbook full of yellow marks into a page of notes.

## What the list looks like

This is the export of a small test file with a highlight on page 1 and a sticky note beside it:

- Page 1, Highlight (Asha, 2026-01-02 03:04): "brown fox", with the comment "Nice phrase".
- Page 1, Note (Ben): "Check this – naïve?"
- Page 2, Attached file: "see file".

The words "brown fox" are not stored in the comment. A highlight is just a colored area, so the tool looks up which text lies under it. If the area covers half a word, half a word is what you get.

## Three files from one run

- TXT: grouped by page, made for reading and for pasting into notes or an email.
- CSV: one line for each comment with page, type, marked text, comment, author, date and link. It opens in Excel or Google Sheets, where you can sort by author or tick off what is done.
- JSON: the same fields plus the position on the page in points, for scripts.

## Links are a separate export

Set "What to export" to Links and you get every link with its web address or the page it jumps to. In a long manual that can be hundreds, which is why links stay out of the comment list unless you choose Everything. A quick look through the addresses is also a way to check a document for dead or odd links.

## When nothing is found

- The marks were printed into the page. "Print to PDF" or flattening turns comments into plain ink, and after that they are part of the picture.
- The highlights live in your reader, not in the file. Some e-book and note apps keep them in their own library until you export the PDF with annotations.
- The file is a scan. Marks from a highlighter pen on paper are image dots.

## Details to know

Replies are listed as Reply, in the order the file stores them, without the thread around them. Drawings, stamps and shapes appear with their type and author, but a freehand line has no text to export. Dates are shown as the author's program wrote them, without converting the time zone. Form fields are not comments and are left out.`,
	features: [
		"Marked text of highlights, underlines and strikethroughs next to the comment",
		"Page, author and date for each entry",
		"TXT for reading, CSV for spreadsheets, JSON with positions",
		"Separate export of links with their addresses or target pages",
		"Limit the export to certain pages",
		"Reads locked files once you give the password",
	],
	howToUse: {
		name: "How to export comments from a PDF",
		steps: [
			{ name: "Open the reviewed PDF", text: "Drop it on the PDF file box and leave Pages empty for the whole document." },
			{ name: "Decide on What to export", text: "Comments and highlights is the default; Links and Everything are the alternatives." },
			{ name: "Press Export comments", text: "The list appears on the page, so you can check it before saving." },
			{ name: "Take the format you need", text: "Copy the text, or download the TXT, CSV or JSON file." },
		],
	},
	faqs: [
		{ question: "How do I extract only the highlighted text from a PDF?", answer: "Export and open the CSV file. The column with the marked text holds just the highlighted words, one highlight per line." },
		{ question: "Can I open the comments in Excel?", answer: "Yes, use the CSV file. Accents and other scripts are kept, and entries that look like formulas are stored as text." },
		{ question: "Why is the highlighted text cut off or empty?", answer: "The text is found by position. If the colored area does not cover the whole line, or the page is a scan without text, less or nothing is found." },
		{ question: "Does it work with comments from Acrobat, Preview or a browser?", answer: "Yes, as long as the program saved them into the PDF as standard annotations." },
		{ question: "Does exporting remove the comments?", answer: "No. The PDF is only read. Remove PDF Annotations makes a clean copy." },
	],
	seoDescription: "Export PDF comments and highlights with the marked text, page, author and date as TXT, CSV or JSON. Flattened marks and scans cannot be read.",
};

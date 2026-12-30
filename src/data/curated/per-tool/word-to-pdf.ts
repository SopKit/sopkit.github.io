import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A PDF looks the same for everyone, and nobody changes it by accident. This converter makes one from a .docx file when you have no Word at hand: on a borrowed computer, a phone or a Chromebook.

## If you do have Word, use it

Word itself makes the best PDF of a Word file, through File, Save As, PDF. It knows every detail of your layout. Google Docs can do the same under File, Download. This page is for the cases where neither is at hand, or where the content matters more than the design.

## What you get

The text is set anew on proper pages. It is real text that can be searched and copied, and the headings become bookmarks in the side bar of the reader.

- Carried over: headings, bold and italic, bulleted and numbered lists, tables, web links, pictures in their size, and centred or right-aligned paragraphs.
- Taken from the document: paper size and margins, title and author.
- Set by you: the size of the text and the typeface, with or without serifs.
- Left out: headers, footers, page numbers, colors, columns, text boxes, comments and special fonts.

## Checked with a report

A report of 1,396 words with two headings, two lists, a table and two pictures became four A4 pages with two bookmarks. The lists kept their numbers, and the pictures were 200 and 100 pixels wide, as in Word. Because letters and spacing differ a little from Word, the line breaks differ as well. A document that just fits on one page there may run to two here. Choose a smaller Text size in that case.

## Hindi, Tamil, Arabic, Chinese

Latin, Greek and Cyrillic letters and nine Indian scripts are written as real text. So a Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi or Odia document can be searched and copied after the conversion. It must be typed in Unicode, as phones and Windows do it. Text in an old font such as Kruti Dev comes out as Latin letters, because that is what such a file holds; convert it to Unicode first.

For a document in another script, such as Arabic or Chinese, the browser draws each page as a picture, using the fonts of your device, and lays the words invisibly over it. Chinese and Japanese can then be searched, Arabic and Hebrew cannot. The result tells you when this happened.

Old .doc files and documents with a password cannot be read. Save them as .docx without a password first.`,
	features: [
		"Makes PDFs with real, searchable text",
		"Turns headings into bookmarks",
		"Keeps lists, tables, links and pictures",
		"Takes paper size and margins from the document",
		"Text size and typeface can be changed",
		"Real text for Hindi, Tamil, Bengali and other Indian scripts",
	],
	howToUse: {
		name: "How to convert Word to PDF",
		steps: [
			{ name: "Choose the document", text: "Drop a .docx file. The number of words and pictures appears." },
			{ name: "Set the pages", text: "Keep As in the document, or choose another Page size, Text size and Typeface." },
			{ name: "Convert", text: "Press Convert to PDF and leaf through the preview." },
			{ name: "Save", text: "Download the PDF. It has the name of your document." },
		],
	},
	faqs: [
		{ question: "Can I convert a Hindi Word file to PDF?", answer: "Yes. Unicode Hindi becomes real text with correctly joined letters, so words can be searched and copied. The same goes for eight more Indian scripts." },
		{ question: "Why does the PDF look different from Word?", answer: "The text is set again with other fonts, and headers, colors and text boxes are left out. For an exact copy, export from Word or Google Docs." },
		{ question: "Can I convert a .doc file?", answer: "Not directly. Open it in Word, Google Docs or LibreOffice and save it as .docx." },
		{ question: "Are page numbers included?", answer: "No, as they are part of the header or footer. Add them afterwards with the page number tool." },
		{ question: "Is my CV safe to convert here?", answer: "The file is not uploaded. But check the look with care, as CVs often use columns and text boxes, which are not kept." },
		{ question: "Does it keep links?", answer: "Yes, links to websites can be clicked in the PDF." },
		{ question: "Can several documents become one PDF?", answer: "Convert them one by one and join the PDFs with the merger." },
	],
	seoDescription: "Convert a .docx file to a PDF with real text, bookmarks, tables and pictures, right in your browser. No Word needed. See what is kept and what is not.",
};

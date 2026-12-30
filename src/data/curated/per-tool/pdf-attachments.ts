import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page finds files that are attached to a PDF and lets you save them. An attachment is a complete file, such as a spreadsheet or an XML invoice, that travels inside the PDF like an enclosure in an envelope.

Readers seldom point them out. Adobe Acrobat Reader and Firefox, for example, list attachments in a side panel that is easy to miss, so a file can reach you and stay unnoticed.

## Two places a file can hide

- The attachment list of the document. This is where "Attach file" in most programs puts it, and where electronic invoices keep their data.
- A pin on a page. Reviewers can drop a file on a certain spot, where it shows as a paperclip or pushpin.

Both places are searched. Our test file had a CSV table and a text note with a Hindi name in the list, plus a third file pinned to page 2. All three came out with their names, and their contents were unchanged.

## Electronic invoices

German ZUGFeRD and French Factur-X invoices are ordinary looking PDFs with an XML file inside. The page is for people, the XML for accounting software. If your program wants the XML, look for factur-x.xml or zugferd-invoice.xml in the list.

## Is it safe to open what comes out?

Treat it like an attachment to an email. A PDF can carry any kind of file, including programs and Office documents with macros, and nobody checked it for you. This page only copies the bytes out; it does not open or run them. Look at the ending of the name, and if you did not expect the file, leave it closed. The File Type Detector tells you what a file really is.

## What does not count as an attachment

Pictures on a page are part of the page, not enclosed files; use Extract Images from PDF for those. The same goes for text and tables. A link to a file on a website or a company drive is only an address, so there is nothing in the PDF to save. In a PDF portfolio, by contrast, the documents in it are real attachments and the cover page is often just a note asking for a newer reader.

If you get "This PDF has no attached files", both places are empty.`,
	features: [
		"Finds files in the document's attachment list",
		"Also finds files pinned to a spot on a page",
		"Keeps the original names, including non-English ones",
		"Save files one by one or all in a ZIP",
		"Works with protected PDFs when you know the password",
	],
	howToUse: {
		name: "How to extract attachments from a PDF",
		steps: [
			{ name: "Pick the PDF", text: "Drop it on the PDF file box and type its password if the box asks for one." },
			{ name: "Press Find attachments", text: "Every page is searched as well, so a long document takes a moment." },
			{ name: "Save what you need", text: "Press Download beside a file, or Download all to get everything in one ZIP." },
		],
	},
	faqs: [
		{ question: "How do I open an attachment in a PDF?", answer: "Extract it here, then open the saved file with the program for its type. Adobe Acrobat Reader also lists it in the panel with the paperclip." },
		{ question: "Why did I not see that something was attached?", answer: "The pages look the same with or without attachments. Only a side panel in the reader, or a pin on a page, gives them away." },
		{ question: "Can I get the XML out of a ZUGFeRD or Factur-X invoice?", answer: "Yes. It is an ordinary attachment and appears in the list with its own name." },
		{ question: "Will this remove the attachments from the PDF?", answer: "No. You get copies, and the PDF stays as it was." },
		{ question: "Does it extract pictures or fonts?", answer: "No. Those are building blocks of the pages, not attached files." },
	],
	seoDescription: "Find and save files attached to a PDF, including files pinned to a page and invoice XML. Keeps their names. Pictures on pages are not attachments.",
};

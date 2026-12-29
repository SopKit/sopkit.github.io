import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Offices, courts, archives and fax systems often ask for TIFF, and usually they want all pages in one file. That is what this converter makes at the start: one TIFF that holds every page of the PDF, at 300 DPI. If the other side wants one file for each page, change the Files setting.

## Three kinds of TIFF

- Color: 24-bit pictures with LZW compression. Nothing is lost, and nearly every program reads it.
- Gray: 8-bit gray with LZW. Good for forms and photos without colour, at a smaller size.
- Black and white (fax, Group 4): one bit for each pixel. This is the format of fax servers and many document archives, and it makes tiny files. Light gray turns white and dark colours turn black, so it is meant for text, not for photos.

The difference is large. In our tests a two-page letter in color at 300 DPI had 374 KB. Two scanned pages in Group 4 at 200 DPI had 4,912 bytes in all. We opened both files with a separate TIFF reader: each held two pages, with the right resolution and compression in the tags.

## What the receiver may ask for

Read the instructions of the portal or the archive first. The usual questions are:

- Resolution: 300 DPI for most archives, 200 for fax.
- One file or many: "multipage TIFF" means the first choice in Files.
- Compression: "CCITT T.6" and "CCITT Group 4" are two names for the same thing.

## What does not survive

A TIFF is a stack of pictures. Text cannot be searched, links and form fields are gone, and the file says nothing about who wrote it. Keep the PDF next to it. If you need a searchable copy as well, that has to stay a PDF.

Long documents take memory, since every page is drawn at full size. If the browser gives up on a few hundred pages, convert them in parts, for example 1-100 and then 101-200.`,
	features: [
		"All pages in one TIFF, or one TIFF for each page",
		"LZW compression without loss for color and gray",
		"CCITT Group 4 for faxes and black and white archives",
		"Resolution stored in the file, 300 DPI at the start",
		"Reads locked PDFs with the password",
		"Lists pages, pixels, compression and size after the run",
	],
	howToUse: {
		name: "How to convert a PDF to TIFF",
		steps: [
			{ name: "Choose the PDF", text: "Drop the file in the box. Leave Pages empty for the whole document." },
			{ name: "Pick the kind of TIFF", text: "Set Files to one TIFF with all pages or one for each page, and choose Color, Gray or Black and white under Colors." },
			{ name: "Set the resolution", text: "Leave 300 in Resolution (DPI), or type what the receiver asks for." },
			{ name: "Convert", text: "Press Convert to TIFF, read the summary and download the file." },
		],
	},
	faqs: [
		{ question: "Why do I see only the first page?", answer: "Many picture viewers, and web browsers too, show only page one of a TIFF. Windows Photo Viewer, IrfanView, Preview on the Mac and fax software let you turn the pages." },
		{ question: "Which setting makes the smallest file?", answer: "Black and white (fax, Group 4). A page of text shrinks to a few kilobytes." },
		{ question: "My logo vanished in black and white. Why?", answer: "Light colours count as white there. Use Gray for that document." },
		{ question: "Can I get JPEG compression inside the TIFF?", answer: "No. It loses detail and some readers do not support it. For small colour files, JPG pictures or the PDF itself are a better choice." },
		{ question: "Is the file ending .tif or .tiff?", answer: "It is .tif. Both endings mean the same, and you can rename the file." },
	],
	seoDescription: "Convert a PDF to one multipage TIFF or to one file per page. Color, gray or black and white CCITT Group 4 for fax and archives, with the DPI you need.",
};

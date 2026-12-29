import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A PDF that will not open is often less broken than it looks. Every PDF ends with a table that says where each piece of the file starts. If a download stops early, or a program writes the wrong number, viewers cannot find the pages although they are still there. This page searches the file piece by piece, builds a new table and saves the pages it can find.

## What it repaired in our test

We damaged a four-page report on purpose, one fault per copy. All four pages came back, with the same text, from these:

- the pointer to the table was wrong or missing
- every position in the table was shifted
- the closing part of the file was missing
- the first line was missing, or other text was stuck in front of it
- the stated lengths of the page contents were wrong
- the list of pages was empty

After each repair, two other PDF programs read the new file without a complaint.

## Files that were cut off

How much survives depends on where the cut is and on the program that made the PDF. Our 12-page samples give an idea:

- Printed from Chrome: cut at 70 percent, all 12 pages, but in substitute fonts. Cut at 40 percent, nothing could be saved.
- Written by Ghostscript: 12 pages at 70 percent, again with other fonts. At 40 percent the second half was damaged.
- A scan with one photo per page: 8 pages at 70 percent, 4 at 40 percent.

Some PDFs keep all page information in one packed block at the end. If that block is gone, no page can be found, and the tool says so.

## What it cannot do

It cannot invent bytes that are missing. If the content of a page is damaged, the page number is named in the result, and you may see a blank or half page. A PDF that was sent as text by mistake, so that line endings were changed inside it, loses most of its content for good. Locked files are refused, because their contents cannot be read without the key.

## Before you repair

Try the simple things first. Download the file again, or ask the sender for it again, since a complete copy beats any repair. Check the size as well: a file of 0 bytes holds nothing. If the file is really a web page saved under a PDF name, which happens with expired download links, the tool tells you.`,
	features: [
		"Lists what was wrong, in plain words",
		"Rebuilds a broken or missing object table",
		"Saves the remaining pages of files that were cut off",
		"Names pages that are missing or damaged instead of hiding it",
		"Opens the repaired file again as a test before you download it",
		"Recognizes empty files and web pages with a PDF name",
	],
	howToUse: {
		name: "How to repair a PDF",
		steps: [
			{ name: "Keep the original", text: "Work with a copy. The repair writes a new file and leaves yours as it is." },
			{ name: "Choose the file", text: "Drop the damaged PDF on the page, even if your viewer refuses to open it." },
			{ name: "Repair", text: "Press Repair PDF and read the list of what was found." },
			{ name: "Check the pages", text: "Go through the preview. Look closely at any page the result mentions, then download." },
		],
	},
	faqs: [
		{ question: "Why does my PDF say it is damaged and could not be repaired?", answer: "Your viewer tried its own quick repair and gave up. This page looks for the pages in another way, so it is worth a try." },
		{ question: "Can it recover a PDF that is only half downloaded?", answer: "Sometimes. You get the pages that are in the part you have. Downloading it again is always better if you still can." },
		{ question: "The repaired file has strange letters. Why?", answer: "The font was stored in the lost part. The viewer uses another font, which can change the look and sometimes the letters themselves." },
		{ question: "My repaired PDF has blank pages. Can that be fixed?", answer: "No. The page was still listed, but its content is gone or unreadable. Only another copy of the file helps." },
		{ question: "Does it work if I forgot the password?", answer: "No. This is for damaged files. A password is not damage, and it cannot be guessed here." },
		{ question: "Is anything wrong if the result says no damage was found?", answer: "The file was sound and has been written fresh. If a program still refuses it, the problem is probably in that program." },
	],
	seoDescription: "Repair a PDF that will not open: rebuilds the broken table, saves the pages left in a cut-off download and names any page that is lost or damaged.",
};

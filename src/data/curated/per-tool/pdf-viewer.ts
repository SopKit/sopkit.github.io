import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Read a PDF without installing a program and without sending it to a website. The file is opened by the browser and drawn on this page. Closing the tab forgets it.

## Finding your way around

- Arrows and the page box: go one page on, or type a page number to jump.
- Zoom: from the whole page down to small print.
- Turn: shows a sideways scan upright. This turns your view only, not the file.
- Full screen: hides everything else for undisturbed reading.
- Search: type a word or a phrase and press Search. You get a button for each page that has it.

We opened a four-page report and searched for "paragraph 12". The viewer said "Found on 1 page", offered Page 3, and jumped there. Capital letters make no difference.

## Locked and damaged files

When a PDF asks for a password, a box appears under the message. The password is used in this tab to open the file and is not saved. If the file is broken or is not a PDF at all, the viewer says so. A repair tool can often save a file that was cut off during a download.

## When this is useful

Your browser can show PDFs itself, and for daily reading that is fine. A separate viewer helps when a site forces every PDF to download, when a work computer has the built-in viewer turned off, or when a file opens blank there and you want to know whether the file or the program is at fault. It is also a quick check of a PDF you just made with another tool on this site.

## What it does not do

The pages are drawn as pictures on the screen, so you cannot mark text with the mouse and copy it. Use the PDF to text converter for that. Links on the page cannot be clicked, and forms cannot be filled in. Search needs real text in the file: in a scan nothing is found, even if you can read the word with your own eyes. Run OCR on the scan first, and then the search works.`,
	features: [
		"Opens PDFs in the browser, without an upload",
		"Search shows every page that has the word",
		"Zoom, turn and full screen",
		"Jump to a page by its number",
		"Opens locked files with the password",
	],
	howToUse: {
		name: "How to view a PDF online",
		steps: [
			{ name: "Open the file", text: "Drop the PDF on the page or choose it from your device." },
			{ name: "Read", text: "Use the arrows or type a page number, and set the zoom to suit your screen." },
			{ name: "Search", text: "Type a word, press Search, and click one of the pages that are offered." },
		],
	},
	faqs: [
		{ question: "Is my PDF uploaded?", answer: "No. It is read by your own browser." },
		{ question: "Why does the search find nothing?", answer: "The PDF is probably a scan, which holds pictures and no text. Try another word first; if that fails as well, use OCR." },
		{ question: "Can I copy text?", answer: "Not in this viewer. The PDF to text tool gives you the text of all pages or a few." },
		{ question: "Can I open a PDF on my phone?", answer: "Yes. Choose it from the Files app. Turn the phone sideways to make small print larger." },
		{ question: "Does turning the page change my file?", answer: "No, only the view. The rotation tool saves the turn in the file." },
		{ question: "How do I print from here?", answer: "This viewer has no print button. Open the file in your browser or PDF program to print it." },
	],
	seoDescription: "Open and read a PDF in your browser without uploading it. Search all pages, zoom, turn, jump to a page, and unlock files with their password.",
};

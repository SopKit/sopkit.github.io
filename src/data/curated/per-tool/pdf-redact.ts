import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A black box drawn over a name hides it from the eye and from nothing else. The letters are still in the file, and a reader can copy them from under the box. Court papers and company reports have leaked that way more than once. This tool removes what you black out.

## How the text really goes

Every page is drawn as a picture, the black areas are painted into that picture, and a new PDF is built from the pictures alone. Nothing of the old file goes into the new one: no text, no comments, no form answers, no bookmarks, no author, no title. So there is nothing left under the box.

The price is that no page can be searched or copied any more, not even the harmless parts. If you need search, run OCR on the redacted file; it can only find what is still visible.

## Two ways to mark

- Words or phrases: one per line. Capital letters and spaces do not matter, and a name that breaks over two lines is found. Parts of words are found too, so Ann also covers the start of Annual.
- Areas: drag over the page. Use this for signatures, photos, stamps and everything in a scan.

## What our test file showed

We hid the name "Asha Verma" in all the places a name can hide: in normal text, across a line break, as invisible text, in a form field, in two comments, on a sideways page, and in the author field. We added a card number as a second phrase. The report counted 8 matches covered on two pages. Then we unpacked the saved file completely and searched it for both. Neither was there.

If a phrase is not found at all, the report says so. Check the spelling then: a name in the file may be written with an initial or a hyphen.

## Before you send it

- Scans have no text to search. The pages are named in the report; mark the areas by hand.
- Look for other clues: a job title, an address or a file number can give a person away without the name.
- The length of a black bar can hint at the word below it. Make the area wider when it matters.
- Check the file name. It is easy to redact a letter and send it as letter-asha-verma.pdf.`,
	features: [
		"Removes the text instead of covering it",
		"Finds words in text, form answers and comments, also across lines",
		"Areas can be marked with the mouse or a finger",
		"Drops title, author and all other metadata",
		"Reports matches for each page, and phrases that were not found",
		"Picture quality from 120 to 300 DPI",
	],
	howToUse: {
		name: "How to redact a PDF",
		steps: [
			{ name: "Open the PDF", text: "Drop the file on the page." },
			{ name: "List the words", text: "Type names and numbers, one per line, in Words or phrases." },
			{ name: "Mark areas", text: "Drag over signatures, photos and anything in a scan." },
			{ name: "Redact", text: "Press Redact PDF and read the report about the matches." },
			{ name: "Check every page", text: "Leaf through the new file from start to end before you send it." },
		],
	},
	faqs: [
		{ question: "Can the blacked-out text be recovered?", answer: "Not from the new file, since it is not in there. Whoever has the original can still read it, so do not send that along." },
		{ question: "Why can I no longer select any text?", answer: "All pages are pictures now. That is what makes sure that nothing is left behind." },
		{ question: "Is a black box in Word or in a PDF reader enough?", answer: "No. The words stay in the file below it and can be copied out." },
		{ question: "Which picture quality should I choose?", answer: "Print (200 DPI) for most papers. Take Fine print (300 DPI) for tiny text, and Screen (120 DPI) for the smallest file." },
		{ question: "Does it find names in a scan?", answer: "No, a scan has no text. The tool names those pages. Drag over the places yourself." },
		{ question: "Is the document uploaded?", answer: "No. It is processed in your browser, which matters for exactly this kind of paper." },
	],
	seoDescription: "Redact a PDF so the text is really gone, not just covered. Search for names or mark areas. Comments, form answers and metadata are removed too.",
};

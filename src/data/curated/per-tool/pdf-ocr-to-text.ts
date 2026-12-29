import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Some PDF files are only photos of paper: a scanned letter, a receipt, a page from an old book. You cannot mark a word in them. This tool looks at the pictures, recognises the printed letters (this is called OCR) and gives you the words as text to copy or save.

It reads English print. Other languages, handwriting and formulas are not recognised. With Hindi or Chinese you get random letters, not an error, though a hint appears when the letters were hard to read.

## Try this first

Mark a line in your PDF reader. If single words can be marked, the text is already in the file, and the PDF to Text tool gets it out faster and without a single mistake. OCR is for pages where this fails.

## How well does it do?

We scanned a two-page receipt at 200 DPI, and all words and numbers were right, among them receipt number 48213 and the sum 12,500.00. It took about three seconds. The same page at only 100 DPI and set two degrees askew was read without an error too. Real life is harder than that. Expect trouble with

- faint copies and thin gray print
- stamps or signatures across the text
- letters smaller than about 6 points
- photos with shadows or a bent page
- tables, which come out as lines without columns

## Check these things yourself

OCR mixes up characters that look alike: 0 and O, 1 and l, 5 and S, rn and m. In a sentence you notice it. In an account number, an amount or a date you do not. Compare every number that matters with the picture. If many letters on a page were doubtful, a message names the page.

## The first run takes longer

The browser loads about 7 MB of recognition files from this site once. The scan itself is not sent anywhere; the reading happens on your device. A long document keeps the processor busy, so do 20 pages at a time on a phone.`,
	features: [
		"Reads printed English text from scans and photos in a PDF",
		"Shows the text and saves it as a .txt file",
		"Marks where each page starts",
		"Names pages that were hard to read or empty",
		"Copes with slightly crooked scans",
		"Shows progress page by page, with a Cancel button",
	],
	howToUse: {
		name: "How to get text from a scanned PDF",
		steps: [
			{ name: "Choose the scan", text: "Add the PDF and enter single pages in Pages to save time, for example 1-3." },
			{ name: "Start reading", text: "Press Read the text. The first run also loads the recognition files." },
			{ name: "Compare", text: "Check names, sums and dates against the scan." },
			{ name: "Copy or save", text: "Press Copy, or download the text file." },
		],
	},
	faqs: [
		{ question: "Can it read handwriting?", answer: "No. It is trained on printed letters. Neat block capitals sometimes work, normal handwriting does not." },
		{ question: "How do I make the scan easier to read?", answer: "Scan at 300 DPI, lay the page straight, and use gray or black and white with good contrast. For photos, avoid shadows and hold the camera level." },
		{ question: "Can I get a PDF that I can search instead?", answer: "Yes, with the tool that adds a text layer to a scan. It keeps the look of the page and puts the words behind it." },
		{ question: "Why are the lines in a strange order?", answer: "The page probably has columns or boxes. Crop it to one column, or run the pages one at a time and sort the parts by hand." },
		{ question: "Does it work without internet?", answer: "After the recognition files are loaded, the reading itself needs no connection as long as the page stays open." },
	],
	seoDescription: "Read the text of a scanned PDF with OCR for printed English. Copy it or save a .txt file. Names pages that were hard to read, so you know what to check.",
};

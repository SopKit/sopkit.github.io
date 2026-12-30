import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Compare two versions of a PDF and see what was changed: a list of added, removed and altered words with their page numbers, and pictures of every page that looks different with the changed spots marked in yellow. Choose the original, choose the changed file and press Compare PDFs.

The two checks catch different things. The word list finds a new price or a deleted clause. The page pictures find what words cannot show: a moved logo, a different signature, a swapped chart.

## A contract, before and after

The original had 9 pages, the version that came back had 10. This is the start of the report:

- 4 of 10 compared pages look different: 2, 5, 7, 10
- Page 2: "45" became "30" after "Payment is due"
- Page 7: removed "Clause 7.3 Either party may end this agreement with 60 days notice."
- Page 10: only in the changed PDF

The first change is one number in a payment term, 0.02% of the page area, and easy to miss when reading. Page 5 is in the list of pages without any word change, since a coloured box had been added there. Only the picture shows that.

## Four kinds of page picture

- Side by side: original on the left, changed version on the right. Start here.
- Difference: unchanged areas turn pale and differences stay pink to dark red. Good for finding small spots.
- Overlay: both pages printed on top of each other, so shifted text looks doubled.
- Before and after: two separate pictures per page, to flip between in an image viewer.

Pages that look the same are left out unless you switch off "Only show pages that look different".

## Reading the results fairly

Pages are paired by number: page 3 with page 3. If a page was inserted near the front, every later page is compared with the wrong partner and nearly all of them count as different. The word list handles this better, because it follows the text from page to page and does not report words that only moved.

A percentage is the share of the page area whose colour changed clearly. It says how much ink moved, not how important the change is. In the contract above a single number made 0.02%. The same 9 pages saved again by another program gave no visible difference and an empty word list. If a program draws the letters a little differently, small percentages can appear on every page while the word list stays empty.

## Limits

- Scans have no words to compare, only pictures of them. The report says so. Run both files through OCR first if you need the word list.
- A slightly crooked rescan differs over the whole page.
- Tables and columns are read in the order in which the PDF stores them. If the two files store them differently, a moved cell shows up as removed and added.
- Metadata, bookmarks and hidden layers are not compared.
- Every page is drawn twice in your browser's memory. For documents of several hundred pages, compare part by part with the Pages box.`,
	features: [
		"Lists changed, added and removed words with page numbers",
		"Marks the changed spots on both versions, side by side",
		"Difference, overlay and separate before and after pictures",
		"Names pages that exist in only one of the files",
		"Skips identical pages, or shows them all if you want",
		"Opens password-protected files when you type their passwords",
	],
	howToUse: {
		name: "How to compare two PDF files",
		steps: [
			{ name: "Choose both versions", text: "Drop the older file on Original PDF and the newer one on Changed PDF. The order decides what counts as added or removed." },
			{ name: "Pick the pictures", text: "Leave Page pictures on Side by side for a first look. Limit the Pages if only one chapter matters." },
			{ name: "Compare", text: "Press Compare PDFs and read What changed first. It can be copied into an e-mail." },
			{ name: "Look at the marked pages", text: "Scroll through the pictures below the list and download the ones you need as PNG files, one by one or as a ZIP." },
		],
	},
	faqs: [
		{ question: "How can I see the differences between two PDF files?", answer: "Choose the original and the changed file and press Compare PDFs. You get a list of changed words and side-by-side pictures with the changes marked." },
		{ question: "Can it compare scanned documents?", answer: "By appearance only, and both scans must be straight and of the same size. Words can be compared after both files have been given a text layer with OCR." },
		{ question: "Why are all pages reported as different?", answer: "Usually a page was added or removed near the beginning, or the two files were made with different fonts. The word list tells you whether the wording changed." },
		{ question: "Can I compare a Word file with a PDF?", answer: "Export the Word document as a PDF first, then compare the two PDFs." },
		{ question: "Is a result of no difference proof that the files are identical?", answer: "No. It means the compared pages look alike at the chosen resolution and contain the same words. The files can still differ in metadata, attachments or links." },
		{ question: "What if my PDF has a password?", answer: "Choose the file as usual. The file box then asks for its password. The report and the pictures are not protected afterwards." },
	],
	seoDescription: "Compare two PDFs and get a list of changed words with page numbers, plus side-by-side pages with every difference marked. Scans by image only.",
};

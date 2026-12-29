import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A scanned PDF is a stack of photographs, so Ctrl+F finds nothing and you cannot select a sentence. This tool runs OCR (optical character recognition) on each page and lays the recognised words, invisibly, on top of the picture. The page looks the same as before, but you can now search it, select text and copy it.

It reads English only. Hindi, Arabic, Chinese and other scripts come out as wrong letters or question marks, and accents in French or German words are not reliable.

## An example from start to finish

We made a two-page test scan at 200 dots per inch: a short invoice letter, stored as grey pictures, 191,785 bytes, no text inside. With the settings untouched, the result line read "52 words added across 2 pages." The new file, scan-searchable.pdf, was 193,619 bytes.

The text extractor pdftotext found nothing in the original. In the new file it found all 52 words, including "Invoice number 48213" and the amount 1,250.00. Small print is harder, so we also tried a page of dense 6-point text scanned at 300 dots per inch: all 468 words were right. Both samples were clean, dark type. A faded receipt or a phone photo taken at an angle will do worse.

## Check these before you rely on it

- Numbers. When we scanned the same letter at only 72 dots per inch, every word was right but the invoice number 48213 became 458213. Compare amounts, dates and account numbers with the picture before you copy them.
- Sideways pages. A page that lies on its side on screen is read as nonsense. In our test one such page produced 111 "words" of rubbish. Turn it upright with a rotate tool first. A page that already displays upright is fine, whatever its internal rotation.
- Reading order. Copied text can jump between the two halves of a line, or between columns, because words are placed where they were seen and your reader decides the order. Searching for a single word is not affected.
- Handwriting, stamps and text over a photo are mostly missed.

## Pages that already contain text

Many PDFs are a mix, for example a typed cover sheet followed by scanned receipts. "Skip pages with selectable text" is on from the start, so typed pages are left alone and do not get every word twice. The result line says how many pages were skipped.

Switch it off for a scan that carries a bad text layer from an old copier, but know that the old layer stays in the file underneath the new one.

## Time and size

The recognition files are about 7 MB and are loaded from this site the first time you press the button. After that, expect a few seconds a page, more on a phone. For a long document, enter a range such as 1-20 in the Pages box and work in parts. Cancel stops the job at any moment.

The scan itself is neither recompressed nor straightened, so quality and file size hardly change. If you want the words in a plain text file instead of a PDF, use the PDF OCR to Text tool.`,
	features: [
		"Adds an invisible text layer, so the scan looks the same but can be searched",
		"Places every word over its position on the page",
		"Skips pages that already have selectable text, and says how many",
		"Page range box for long documents",
		"Handles pages stored sideways with a rotation mark",
		"English recognition, with the files served from this site",
	],
	howToUse: {
		name: "How to make a scanned PDF searchable",
		steps: [
			{ name: "Drop the scan on the PDF file box", text: "Pages should be upright on screen. A file with a password must be unlocked first." },
			{ name: "Choose the pages", text: "Leave the Pages box blank for the whole document, or type something like 1, 4-9." },
			{ name: "Press Add text layer", text: "The first run takes longer, because the recognition files are loaded." },
			{ name: "Download and test it", text: "Open the new PDF, press Ctrl+F or Cmd+F and look for a word you can see on the page." },
		],
	},
	faqs: [
		{ question: "Which languages can it read?", answer: "Only English. Other languages in Latin letters are partly readable, but expect missing accents; other scripts do not work." },
		{ question: "Does OCR change how my document looks?", answer: "No. The text is added with an invisible drawing mode over the original picture, which is left as it is." },
		{ question: "Why does it say that every page already has text?", answer: "Your PDF has selectable text, so OCR is not needed. Switch off the skip option only if that text is wrong." },
		{ question: "Can I edit the scanned text afterwards in Word?", answer: "Not directly from this file, since the visible page is still a picture. Copy the text out, or use PDF OCR to Text to get it as a text file." },
		{ question: "What scan resolution is best?", answer: "300 dots per inch in grey is a safe choice. Our test letter in 16-point type was still read correctly from a scan at 100, but small print needs the detail." },
		{ question: "Is my scan uploaded for the recognition?", answer: "No, the reading is done by your own computer or phone, which is also why it takes longer there than on a server." },
	],
	seoDescription: "Run OCR on a scanned PDF so you can search, select and copy its text. Reads English only, skips pages that already have text, and keeps the scan as it is.",
};

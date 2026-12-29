import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Count the words of a PDF without copying its text into Word first. You get the total, the characters with and without spaces, a reading time, and the count for every page.

Programs disagree about the number of words in the same PDF, sometimes by several percent. The rules used here are written out below, so you can say how your figure was reached.

## What counts as a word

A PDF stores letters at positions on a page. The page puts them back into lines and then counts everything between two blanks that contains a letter or a digit, the way a word processor does.

- "state-of-the-art" is one word. Set "Words joined by a hyphen" to "Count each part" and it becomes four.
- A web address, a date such as 12/05/2026 and "don't" are one word each.
- A word cut at the end of a line, "exam-" and "ple", is put together again and counted once.
- Joined letters are written out. Many books store the "fi" in "office" as a single sign; it does not split the word, and it counts as two characters.
- Bullets, dashes with blanks around them and the dots in a table of contents are not words. They do count as characters.
- Every Chinese character and every Japanese kana counts as one. Thai, Lao, Khmer and Burmese have no blanks either, and there the browser's own dictionary finds the words.

## Checked by hand and by a second program

Page 1 of our sample reads "The quick brown fox jumps over the lazy dog. A second line for a comment, plus an exam-ple of a word cut by a hyphen", with the last break as in a printed book. That is 25 words by hand, and 25 is the answer. A counter that takes the two halves of the cut word separately would say 26.

For long texts we extracted the words with the program pdftotext and counted them by the same rules. The 38-page bzip2 manual came to 11,826 words both times. A manual of more than 67,000 words differed by a single one.

## Headers, footers and page numbers

A report with its title on top of 80 pages carries that title 80 times. Tick "Leave out headers and footers that repeat" and lines that stand at the top or bottom of at least a third of the pages are not counted; numbers in them may change from page to page. The two outermost lines on each side are examined. In the bzip2 manual this takes away 102 words, almost three for every page. Footnotes, captions and the bibliography are ordinary text and always count. If your limit excludes them, use the Pages box to leave out whole pages.

## Reading time

It is the word count divided by 200 a minute, a common pace for reading with attention. Reading aloud is slower, and a dense technical page takes longer than a novel.

## When the answer is no text

A scan looks like text but consists of pictures. In that case the page says so in place of showing a zero. Run the file through PDF OCR to Text and count the result. Pages without text inside an otherwise normal file are listed by number, because a single scanned appendix is easy to overlook.`,
	features: [
		"Words, characters with and without spaces, and reading time",
		"Count for each page, and a choice of pages",
		"Words split across two lines are joined before counting",
		"Hyphenated words as one or as several",
		"Can leave out repeating headers, footers and page numbers",
		"Handles text without blanks, such as Chinese, Japanese and Thai",
		"Names pages that hold only a picture",
	],
	howToUse: {
		name: "How to count words in a PDF",
		steps: [
			{ name: "Add the PDF", text: "Drop it on the PDF file box and enter the Open password if there is one." },
			{ name: "Limit the Pages", text: "Type 3-20, for example, to skip the title page and the bibliography. Empty means all pages." },
			{ name: "Choose the rules", text: "Decide how hyphenated words count and whether repeating headers and footers are left out." },
			{ name: "Press Count words", text: "The total stands at the top, the pages follow below it." },
		],
	},
	faqs: [
		{ question: "Why does Word show a different number for the same text?", answer: "Word counts the original with footnotes and text boxes as set in its options, and it has no page headers in the total. Leave out the repeating headers here to get close to it." },
		{ question: "How do I count the words of only one chapter?", answer: "Type its pages into the Pages box, for example 12-31." },
		{ question: "Can it count words in a scanned PDF?", answer: "Not directly, because a scan has no text. Convert it with OCR first; the result then depends on how well the letters were recognised." },
		{ question: "Are numbers counted as words?", answer: "Yes. A figure such as 2026 or 3.5 counts as one word, as it does in most word processors." },
		{ question: "Does it include tables and captions?", answer: "Yes, all text on the page is counted. Letters that are part of a picture, as in many charts, are not." },
		{ question: "What about a protected PDF?", answer: "If it opens without a password, it is counted directly. If it asks for one, type it in the Open password box." },
	],
	seoDescription: "Count words, characters and reading time of a PDF, in total and per page. Says how hyphens and headers are counted. Scans need OCR first.",
};

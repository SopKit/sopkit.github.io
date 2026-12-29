import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Most large PDFs are large because of their pictures. A phone scan of one page can hold ten times more detail than any screen or office printer can show. This compressor makes those pictures smaller and leaves the text alone, so you can still select and search it.

## By quality, or under a size

By quality offers three levels, named after the picture detail that is left:

- Light, 200 DPI: for printing. You will hardly see a difference.
- Medium, 150 DPI: for mail and reading on a screen.
- Strong, 100 DPI: for tight limits. Small print in scans can suffer.

Under a size works the other way round. You type the limit in KB, and the tool tries milder settings first and stops as soon as the file fits. This is the tab for forms that say "maximum 500 KB".

## Measured on a two-page scan

- Original: 187.3 KB.
- Medium: 73.4 KB, which is 61% less.
- Limit of 100 KB: 93.6 KB.
- Limit of 40 KB: 38.2 KB, still readable but visibly softer.

A form without any pictures went from 10.4 to 9.1 KB, only by packing the data better.

## When nothing helps

A text document with 30 pages and no pictures was refused with the message that there is nothing to compress. That is honest: the letters in a PDF already take little room. If such a file is large, embedded fonts are the usual reason, and those are needed to show the text.

If a file cannot be brought under your limit, you are told the smallest size that was reached. There is one more switch then: turning the pages into pictures. It saves space in files full of drawings, but the text can no longer be selected, so it is off at the start. Splitting the file is often the better way.

## What stays untouched

Links, bookmarks and form fields stay. Small logos are left as they are, because compressing them saves nothing and shows at once. Pictures in special print colors are skipped as well. A digital signature becomes invalid, and the report reminds you when the file had one.`,
	features: [
		"Makes pictures smaller and keeps text as text",
		"Three levels, or an exact limit in KB",
		"Shows the size before and after, and how many pictures were changed",
		"Tells you when a file cannot get smaller",
		"Leaves logos, links, bookmarks and form fields alone",
		"Warns when a digital signature is lost",
	],
	howToUse: {
		name: "How to compress a PDF",
		steps: [
			{ name: "Choose the PDF", text: "Drop it in the file box. Its size is shown next to the name." },
			{ name: "Set the goal", text: "Pick a Level under By quality, or type the largest size under Under a size." },
			{ name: "Compress", text: "Press Compress PDF and compare the two sizes." },
			{ name: "Look before you send", text: "Leaf through the preview, above all the pages with small print, and download the file." },
		],
	},
	faqs: [
		{ question: "Which level should I take?", answer: "Medium for mail. Go to Strong only if the file is still too large, and to Light if it will be printed." },
		{ question: "Why is my PDF not getting smaller?", answer: "It has no pictures, or they are compressed already. The message tells you which of the two it is." },
		{ question: "Can I get a PDF under 200 KB?", answer: "Often, for a few scanned pages. Type 200 under Under a size. A scan of fifty pages will not fit in any readable form." },
		{ question: "Will text get blurred?", answer: "Typed text never. Text in a scan is part of a picture and gets softer at the Strong level." },
		{ question: "Is it better to compress before or after merging?", answer: "After. One run on the joined file is less work, and nothing is compressed twice." },
		{ question: "Are 1 MB and 1000 KB the same here?", answer: "Yes, limits are counted in thousands of bytes, which is the stricter way. A file that fits here fits everywhere." },
	],
	seoDescription: "Compress a PDF by picture quality or to a limit in KB. Text stays selectable, and you see the size before and after. Runs in your browser.",
};

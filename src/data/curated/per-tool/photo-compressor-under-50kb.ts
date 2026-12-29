import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Get a photo under 50 KB and choose how it should look. For one picture this page makes up to four finished versions, all inside the limit: large with stronger compression, or smaller and cleaner. Click through them, compare, and download the one you like.

Other compressors take that decision for you, and you only notice in the form that the face turned to blocks.

## Pixels against quality

A 50 KB budget can be spent in two ways. An iPhone photo of a flower among leaves, 814 KB, gave us these four versions:

- 697 × 900 pixels, 48.4 KB, visible blocks.
- 465 × 600 pixels, 48.3 KB, good. This was the suggestion.
- 310 × 400 pixels, 41.7 KB, clean.
- 194 × 250 pixels, 21.5 KB, clean.

A portrait drawing with a plain wall behind it kept 1500 × 2000 pixels in the same space, so your own photo decides.

Which one is right depends on where the photo goes:

- An application form shows it at thumb size. Take a clean version of 600 pixels or less.
- A website profile or an ID card print needs more pixels. Take the largest version marked "Good".
- A form that names a minimum width leaves no choice. Take the smallest version above that width.

The suggestion is the largest version with a JPEG quality of 70 or more, a level at which faces normally show no blocks.

## 20 to 50 KB, the classic window

Bank and state job forms often print "size of file should be between 20 KB and 50 KB". Press that button and the smaller versions are topped up to more than 20 KB. The window means KB, not pixels, and has nothing to do with the centimetre size of a print.

If your original already fits, a green note says so, and you can upload it as it is.

## Reading the words next to each version

- Clean: quality 85 and above. No visible difference from the original at that size.
- Good: 70 to 84. Fine for faces.
- Some blocks: 50 to 69. Look at the skin and at edges of hair.
- Visible blocks: below 50. Only useful where pixel size matters more than looks.

## Limits of this page

It keeps the shape of the photo and does not crop. For a fixed shape such as 200 × 230 pixels, use the photo page of your exam. One photo is handled at a time, since the point is to compare. For a stack of pictures with one limit, the 20 KB compressor accepts any KB value and does them all in a row.

Sending the photo through a chat app before compressing it is a bad idea. The app has already thrown detail away, and compressing it a second time adds new damage on top.`,
	features: [
		"Up to four versions of one photo, all under the limit",
		"Pixel size, KB and a plain word for quality on each",
		"Buttons for under 50, 20 to 50 and 30 to 50 KB",
		"Any other limit by typing it",
		"Tells you when the original can be uploaded as it is",
		"Keeps the shape of the picture",
	],
	howToUse: {
		name: "How to compress a photo under 50 KB",
		steps: [
			{ name: "Choose the photo", text: "Take the original from the camera or gallery." },
			{ name: "Set what the form accepts", text: "Under 50 KB is selected. Press 20 to 50 KB if there is a minimum." },
			{ name: "Pick a version", text: "Click the entries on the right and watch the preview, especially eyes and hair." },
			{ name: "Download JPG", text: "The file name includes the pixel size of the version you chose." },
		],
	},
	faqs: [
		{ question: "How do I reduce a photo to 50 KB without losing quality?", answer: "Use fewer pixels. Our detailed test photo looked clean at 310 × 400 pixels and showed blocks at 697 × 900, both under 50 KB." },
		{ question: "Is 50 KB enough for a passport size photo?", answer: "Yes. The usual 413 × 531 pixels lie between the clean and the good version of our most detailed test photo." },
		{ question: "Why are fewer than four versions shown?", answer: "Your photo is small, or the larger sizes would look so bad at this limit that they were left out." },
		{ question: "How is this different from the 20 KB page?", answer: "That one handles many files and picks the size itself. This one handles one photo and lets you choose." },
		{ question: "Can I use it for a signature?", answer: "You can, but the exam pages also trim the paper around the signature, which a signature needs more than compression." },
	],
	seoDescription: "Compress a photo under 50 KB, or 20 to 50 KB, and compare up to four versions before you download: more pixels or a cleaner picture, your choice.",
};

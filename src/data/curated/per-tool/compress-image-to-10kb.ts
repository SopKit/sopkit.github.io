import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page turns a photo, scan or signature into a JPG of 10,000 bytes at most. To get there it lowers the pixel size, keeps the JPEG quality at 72 or better, and tells you the size it ended with.

Ten kilobytes suits a signature. It is very tight for a photo of a person, and too tight for a page of text.

## Results we measured

- Blue signature on gray paper, 232 KB: 950 × 633 pixels, 9.7 KB.
- Drawn portrait on a plain background, 2.4 MB: 543 × 724 pixels, 9.7 KB.
- Kitchen photo from an iPhone, 2.08 MB: 160 × 214 pixels, 9.7 KB.
- Full screen capture of 1920 × 1080: 246 × 138 pixels, with letters nobody can read.

The signature keeps almost six times as many pixels per side as the kitchen, because blank paper costs next to nothing. That is the main lesson for this limit: whatever you can crop away before compressing comes back as sharpness.

## Is your limit really a maximum?

Check the wording of the form. For many exam signatures 10 KB is the lower end. SSC and the IBPS bank exams ask for 10 to 20 KB in their 2026 notices, and a file of 9.7 KB is refused there. Use the signature page for those.

A true ceiling of 10 KB exists too. Protean asks for a color signature of at most 10 KB, 2 × 4.5 cm at 200 DPI, when a PAN application is signed with a digital certificate. That is 354 × 157 pixels. We set exactly that size here, and the gray-paper signature came out at 9.3 KB with quality 97.

## Fixed pixel sizes at this limit

With "Exact pixel size" on, the picture may no longer shrink, so quality has to give way instead. The kitchen photo at 354 × 157 needed quality 45, and the list warned about visible blocks. When you see that warning, either choose fewer pixels or a calmer part of the photo.

## Small print

- The result is a JPG, so see-through areas are filled with white.
- Files that are JPG and already below the limit come back byte for byte.
- A PNG logo below 10 KB is converted, and the row then says that your own file was already small enough.`,
	features: [
		"Never above 10,000 bytes, so it passes whether a site counts 1,000 or 1,024 bytes per KB",
		"Picks the pixel size from the content of each picture",
		"Fixed width and height for forms that prescribe them",
		"Warns when the quality had to go below 50",
		"Accepts iPhone HEIC files, PNG, WebP and JPG together",
	],
	howToUse: {
		name: "How to get an image under 10 KB",
		steps: [
			{ name: "Crop first", text: "Cut the picture down to the face or the signature in your phone's gallery." },
			{ name: "Add the file", text: "Drop it on Choose pictures to bring under 10 KB. The work starts without a button." },
			{ name: "Read the row", text: "It shows the new KB, the pixels that are left and the JPEG quality." },
			{ name: "Fix the size if needed", text: "Switch on Exact pixel size and enter what the form demands, for example 354 and 157." },
			{ name: "Download", text: "Open the saved JPG once at full size before you upload it." },
		],
	},
	faqs: [
		{ question: "Can a passport photo look good at 10 KB?", answer: "Up to about 200 pixels wide, yes, if the wall behind the person is plain. Hair, patterned clothes and trees use up the space quickly." },
		{ question: "My form says 10 KB to 20 KB. Is this the right page?", answer: "Better take the 20 KB page, or raise Maximum to 20 and put 10 under Minimum here. A file just below 10 KB fails such a form." },
		{ question: "Why does my file show 9.7 KB and not 10?", answer: "The list divides by 1,024 as Windows does. 10,000 bytes are 9.8 KB in that count." },
		{ question: "Can I shrink a document scan to 10 KB?", answer: "Not usefully. An A4 page became 188 × 267 pixels in our test. Ask for a PDF upload or a higher limit." },
	],
	seoDescription: "Bring a signature or photo to 10,000 bytes or less as a JPG. See the pixels that remain, or fix the size, such as 354 × 157 for a PAN signature.",
};

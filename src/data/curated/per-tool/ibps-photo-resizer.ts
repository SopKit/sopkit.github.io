import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `IBPS forms for PO, Clerk and other posts need four images: photo, signature, left thumb impression and a handwritten declaration. Each has a preferred pixel size and its own KB range, and all four are set up in the tabs above.

- Photo: 200 × 230 pixels, 20 KB to 50 KB.
- Signature: 140 × 60 pixels, 10 KB to 20 KB.
- Left thumb: 240 × 240 pixels at 200 DPI, 20 KB to 50 KB.
- Declaration: 800 × 400 pixels at 200 DPI, 50 KB to 100 KB.

The list is from Annexure III of the CRP PO/MT-XVI notification of 30 June 2026. The clerk notification of the same season repeats it.

## Small picture, large file: the odd part

A 140 × 60 pixel signature is about as big as a postage stamp on screen. Saved normally it takes far less than 10 KB, and the form then says the file is too small. Many people scan again and again without knowing why.

There are two ways out. Keep the preferred pixels and let this page add empty data until the file passes 10 KB, or press "280 × 120 (same shape)" for twice the detail. In our run the 140 × 60 signature was 8.5 KB even at the highest quality, and 1.5 KB of filling brought it to exactly 10 KB.

## Writing the declaration

Copy the sentence from your own notification by hand, in English, with black ink on white paper. Write in normal letters. The notification rules out capital letters for both the declaration and the signature, and a declaration written by someone else makes the application invalid. Candidates who cannot write have a separate instruction in Annexure III.

Spread the text over four or five short lines, so it fills a shape twice as wide as it is high. Long lines on a full page become unreadable at 800 × 400 pixels.

## If you cannot give a left thumbprint

The notification sets an order: right thumb, then a finger of the left hand starting with the forefinger, then a finger of the right hand, then a toe. Write on the sheet which one you used.

## Photo and webcam

The photo needs a light background, preferably white. Caps, hats and dark glasses are out. Religious headwear is fine as long as it does not cover the face. IBPS also takes a live photo by webcam or phone, so the uploaded picture should be recent.

The word "preferred" next to each pixel size means a slightly different picture is not automatically refused. The KB range is the hard limit.`,
	features: [
		"All four IBPS uploads on one page",
		"Preferred pixel sizes and DPI written into each file",
		"Lifts tiny signatures over the 10 KB minimum",
		"Same-shape larger sizes for photo and signature",
		"Trims and whitens the declaration sheet",
		"Leaves the thumb impression untouched apart from size",
	],
	howToUse: {
		name: "How to prepare the four IBPS files",
		steps: [
			{ name: "Photo", text: "Add a recent color picture, place the head inside the oval and download." },
			{ name: "Signature", text: "Add your signature in black ink. Check that File size says OK at 10 KB or more." },
			{ name: "Left thumb", text: "Press the thumb on white paper with black or blue ink, photograph it and add the picture." },
			{ name: "Declaration", text: "Add the handwritten text. Read it in the preview; if you cannot read it there, neither can the examiner." },
		],
	},
	faqs: [
		{ question: "What is the IBPS photo size in KB and pixels?", answer: "20 KB to 50 KB, with 200 × 230 pixels preferred." },
		{ question: "Why does IBPS say my signature is too small?", answer: "It is under 10 KB. Use the finished file from the Signature tab, which is always above the minimum, or choose the 280 × 120 size." },
		{ question: "Can the declaration be typed?", answer: "No, it must be in your own handwriting. The notification makes an exception only for candidates who cannot write." },
		{ question: "Can I sign in capital letters?", answer: "No. A signature in capitals is not accepted." },
		{ question: "Do SBI and other banks use the same sizes?", answer: "We only checked IBPS. Other banks publish their own notifications, so compare the numbers before you reuse a file." },
	],
	seoDescription: "Make all four IBPS files: photo 200x230, signature 140x60, left thumb 240x240 and declaration 800x400, each inside its own KB range as JPG.",
};

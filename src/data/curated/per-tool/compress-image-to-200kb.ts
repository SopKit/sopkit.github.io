import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Here you bring photos, certificates and ID scans down to 200 KB, the limit that several Indian entrance exams set for photos and documents. You get a JPG of 200,000 bytes at most, and the page shows how many pixels it could keep.

## Scanned documents

Two hundred kilobytes is the first of the common limits at which a full page stays comfortable to read. We took an A4 certificate, scanned at 200 DPI (1654 × 2339 pixels, 1.32 MB). It came out at 964 × 1363 pixels and 194 KB, and ordinary 12-point text was clear. The same page at 100 KB was readable but small, and at 30 KB it was not worth sending.

To help a scan along:

- Cut off the table or carpet around the paper.
- Take the photo in even light. Shadows and paper grain eat bytes.
- Do not photograph a screen that shows the document. The dot pattern is expensive to store.

## Photos

A cluttered kitchen photo from an iPhone (2.08 MB) kept 924 × 1232 pixels. A portrait with a plain wall kept 2346 × 3128 of its 3000 × 4000. For an exam photo that is far more than anyone needs.

## Exams with this limit

- UPSC photo: 20 to 200 KB. The 2026 instructions give no pixel size.
- NEET (UG) 2026, JEE (Main) 2027 and CUET (UG) 2026 photo: 10 to 200 KB.
- CUET proof of identity: 10 to 200 KB.

We made a square of 350 × 350 pixels with "Exact pixel size". Even the kitchen fitted, at 182 KB and full quality 100. Because the fixed size cuts equally on both sides, use the page of your exam when the face is off center or needs a certain share of the frame.

## If the original is already below 200 KB

A JPG is passed through without a change. A PNG is converted, which can make it worse: a 173 KB screenshot turned into a 194 KB JPG with fewer pixels. The row tells you when that happens. If your form takes PNG, upload the original.`,
	features: [
		"Result of 200,000 bytes or fewer, whatever you add",
		"Keeps an A4 scan readable: about 960 × 1360 pixels in our test",
		"Width and height can be fixed, with an even crop from the middle",
		"A lower limit as well, for the 20 to 200 KB of a UPSC photo",
		"Tells you if your own file already met the limit",
		"HEIC photos can be added directly",
	],
	howToUse: {
		name: "How to compress a scan or photo to 200 KB",
		steps: [
			{ name: "Prepare the picture", text: "Crop away everything around the paper or the person." },
			{ name: "Add it", text: "Use the box at the top. Several pages of a document can go in together." },
			{ name: "Check the smallest text", text: "Open the finished JPG and zoom in on the finest line, such as a serial number." },
			{ name: "Save", text: "Download each page, or the ZIP with all of them." },
		],
	},
	faqs: [
		{ question: "Which quality does a 200 KB photo have?", answer: "At least JPEG quality 72 of 100 when the page may choose the pixels. The number is shown beside each result." },
		{ question: "Can I join several scans into one 200 KB file?", answer: "Not here. Each picture becomes its own JPG. Make a PDF from the pages if the form allows it." },
		{ question: "Is 200 KB counted as 204,800 bytes?", answer: "Some sites do that. The page stays below 200,000, which is under the line either way." },
		{ question: "Will my photo be made larger to reach 200 KB?", answer: "No. Only a number under Minimum makes a file heavier, and that adds filler data, not detail." },
		{ question: "Why is text blurry although the file is 194 KB?", answer: "The scan probably had shadows, a colored background or a wide border. Crop it, or scan it in even light, and the letters get more of the space." },
	],
	seoDescription: "Compress scans and photos to 200 KB or less as JPG. An A4 certificate stayed readable at 964 × 1363 pixels in our test. Range and exact pixels possible.",
};

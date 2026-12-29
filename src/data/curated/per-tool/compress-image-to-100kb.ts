import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pictures added here come back as JPG files of at most 100 KB. At this weight a photo is good enough for a screen, an email or an online form, but no longer for a large print.

## What fits into 100 KB

These are results from our own test files, all between 86 and 97 KB:

- iPhone photo of a kitchen full of pans, 12 megapixels, 2.08 MB: 630 × 839 pixels.
- iPhone photo of a flower, 814 KB: 846 × 1092 pixels.
- Portrait on a plain background, 2.4 MB: 1893 × 2523 pixels.
- Signature on paper, 232 KB: all 1800 × 1200 pixels stayed.
- A4 certificate scanned at 200 DPI, 1.32 MB: 617 × 873 pixels.

The certificate is the interesting one. Its small print can still be read at 617 × 873, but only just. If the form accepts 200 KB, use the higher limit for documents.

## Forms that ask for 100 KB

Signatures are the usual case. UPSC takes 20 to 100 KB, and the NEET (UG) 2026 and JEE (Main) 2027 bulletins ask for 10 to 100 KB. IBPS wants the handwritten declaration between 50 and 100 KB. All of them have a lower end, so fill in "Minimum (KB)" as well. If a picture is naturally lighter, invisible filler is added to the file until it reaches that number.

UPSC also prescribes the pixels, and three signatures in one image. The UPSC page has those rules built in and is the safer choice.

## Pixels or quality: what gives way

The page never goes below JPEG quality 72 on its own. It would rather take pixels away, since a slightly smaller picture looks better than one full of blocks.

You can force the other way with "Exact pixel size". At 900 × 1200 pixels the kitchen photo needed quality 32, and the row said that blocks are visible. The portrait at the same size kept quality 93. Judge by that number, not by the KB.

## PNG screenshots

A 1920 × 1080 screenshot shrank to 729 × 410 as a JPG of 97 KB, and the text suffered. The Image Compressor can keep it as PNG with fewer colors: the same file came out at 85 KB there, still 1920 × 1080.`,
	features: [
		"Hard limit of 100,000 bytes, checked on the finished file",
		"Quality does not drop below 72 unless you fix the pixel size",
		"Minimum KB for ranges such as 20 to 100",
		"Queue of several files with one ZIP at the end",
		"Unreadable files are named, and the others are still finished",
		"White background for transparent PNG and WebP files, with a note in the row",
	],
	howToUse: {
		name: "How to reduce a picture to 100 KB",
		steps: [
			{ name: "Add one or more files", text: "Drop them on the box, browse, or paste a copied picture." },
			{ name: "Enter the range", text: "Leave Maximum at 100. Add a Minimum if the form names one." },
			{ name: "Look at pixels and quality", text: "Both are shown for each file. For documents, open the result and read the smallest line." },
			{ name: "Download", text: "Take a single JPG, or all of them with Download all." },
		],
	},
	faqs: [
		{ question: "Will a 5 MB phone photo look bad at 100 KB?", answer: "On a phone screen hardly. Zoomed in you notice the missing pixels, because the two 12-megapixel photos above ended up 630 and 1893 pixels wide." },
		{ question: "Can I print a 100 KB photo?", answer: "A small one. 846 × 1092 pixels are enough for about 7 × 9 cm at 300 DPI." },
		{ question: "Why did my 90 KB PNG change at all?", answer: "The page always hands out JPG, because upload forms usually insist on it. The row reminds you that the original was already below the limit." },
		{ question: "How do I bring a PDF to 100 KB?", answer: "Not here, this page reads pictures. A PDF needs a PDF compressor." },
		{ question: "Does the order of the files matter?", answer: "No. They are worked on one after another, and each row can be downloaded as soon as it is done." },
	],
	seoDescription: "Reduce photos, scans and signatures to 100 KB or less as JPG. A detailed iPhone photo kept 630 × 839 pixels in our test. A minimum KB can be set too.",
};

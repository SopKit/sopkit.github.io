import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Take a photo of your signature and this page turns it into a clean JPG below 20 KB: the empty paper is cut away, the gray turns white, and the strokes are fitted into the size your form wants.

It opens at 350 × 150 pixels, a shape that suits most signatures. Two more tabs hold the published values of SSC and IBPS, whose exam forms have a 20 KB limit.

## From a gray photo to a usable file

Our test picture was a blue signature on paper that shaded from light to dark gray, 1800 × 1200 pixels and 232 KB. The strokes filled less than a tenth of the frame.

It became a white box of 350 × 150 pixels with the signature across its full width, still blue, at 16.6 KB. The same photo under the SSC tab gave 709 × 236 pixels and 18.9 KB.

At 140 × 60 pixels, the size IBPS prefers, the picture weighs only 8.5 KB. IBPS also demands at least 10 KB, so the IBPS tab adds 1.5 KB of empty comment data to the file. The picture itself does not change.

## Which size to use

- SSC: 10 to 20 KB, about 6 × 2 cm. That is 709 × 236 pixels at 300 DPI.
- IBPS banks: 10 to 20 KB, 140 × 60 pixels preferred.
- Any other form: read its upload box, then type Width, Height and Maximum. If a minimum is printed, add it too, as a file can also be rejected for being too light.

Railway, UPSC and NTA exams use other limits and have their own pages here.

## When strokes disappear

A thin ballpoint line can be only two pixels wide in the finished file. Sign again with a gel pen or a felt tip, larger than usual, and photograph the paper from close by.

Leave "Pure black and white" off unless the form asks for it. That switch removes every gray pixel, and with them the soft edges that make small writing readable.

Turn off "Make the paper white" if you signed on colored paper that has to stay visible.`,
	features: [
		"Finds the signature on the paper and trims the blank border",
		"Whitens gray or shadowed paper and keeps the ink color",
		"Values of the 2026 SSC and IBPS notices on two tabs, with a link to each notice",
		"Fills light files up to a minimum KB",
		"Turns a picture that was taken sideways",
		"Writes the DPI number into the JPG",
	],
	howToUse: {
		name: "How to make a signature file under 20 KB",
		steps: [
			{ name: "Pick the tab", text: "SSC, IBPS banks, or Any form for everything else." },
			{ name: "Add the photo", text: "Choose or drop the picture of your signature. A HEIC file from an iPhone works too." },
			{ name: "Check Finished file", text: "Look at the strokes, then at the size in KB and the pixels below the picture." },
			{ name: "Adjust Size and limits", text: "On the first tab press one of the sizes, or type width, height, minimum and maximum." },
			{ name: "Download JPG", text: "The button shows the final size of the file." },
		],
	},
	faqs: [
		{ question: "Is 350 × 150 pixels an official size?", answer: "No. It is a starting value for forms that name only a KB limit. Use the numbers from your own form when it prints any." },
		{ question: "Must the signature be in black ink?", answer: "Many notices ask for a black pen, and some accept blue. The page keeps the color you used, so sign with the right pen." },
		{ question: "Why is my file 10.0 KB when the picture is so small?", answer: "It was filled up to the minimum of the form. Image viewers skip the added data." },
		{ question: "Can I sign with a finger on the screen instead?", answer: "The SSC, IBPS and UPSC notices ask for a signature on paper. For other documents a drawn signature may be enough, and there is a separate tool for that." },
		{ question: "Does the background become transparent?", answer: "No, it becomes white. JPG has no transparency, and upload forms expect a white background." },
	],
	seoDescription: "Turn a photo of your signature into a white-background JPG under 20 KB. Starts at 350 × 150 pixels, with tabs for the SSC and IBPS range of 10 to 20 KB.",
};

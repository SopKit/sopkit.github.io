import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a phone photo at four quality settings. Format facts:
// developers.google.com/speed/webp/faq
export const content: ManualToolContent = {
	whatItIs: `Convert JPG to WebP to make the photos on a web page load faster. A 1.56 MB phone photo came out at 719.7 KB with the default quality of 80, less than half the size.

The saving depends mostly on the slider, so it pays to know what each setting does. The same photo, 2016 × 2688 pixels:

- Quality 60: 460.5 KB, 71% smaller
- Quality 80: 719.7 KB, 55% smaller
- Quality 90: 1.18 MB, 24% smaller
- Quality 100: 5.20 MB, more than three times larger

## Why 100 is the wrong choice here

At 100, Chrome and Edge switch to lossless WebP. That stores every pixel exactly, including the noise that JPG compression left behind, and noise takes a lot of space. The JPG never had perfect pixels, so there is nothing to protect.

The number does not mean the same thing in both formats either. If your JPG was saved at 75, do not match it with a WebP at 90. A setting above that of the original gives a larger file, not a better one. Rows that grew say so, and for those pictures you should keep the JPG.

## Check two or three photos up close

Lossy WebP stores color at half the resolution in each direction. That is invisible in landscapes and faces. It can show as soft edges on strong red text or a thin colored line, so look at those before you convert a whole shop catalogue.

Always work from the original JPG. Every conversion loses a little, and going from JPG to WebP and back to JPG loses it twice.

## Will visitors see the pictures?

Chrome, Edge from version 18, Firefox from 65 and Safari from 14 all show WebP, which covers nearly everyone browsing today. Email programs are less reliable. Keep JPG for newsletters and for files that people will download and open in other software.

## Before you upload

Make the picture smaller in pixels too. A photo that is shown 800 pixels wide does not need 2016. Set the width under Size, and that often saves more than the change of format.

The WebP carries no camera data and no copyright note from the JPG. If you rely on those, add them again in your image editor. A side may not be longer than 16,383 pixels, which is the limit of the format.`,
	features: [
		"Shows for every photo how much was saved, or that it grew",
		"Quality slider from 10 to 100, starting at 80",
		"Resizes in the same step",
		"Turns sideways phone photos upright",
		"Leaves camera data and location out of the web version",
		"Handles many photos and saves them as webp-pictures.zip",
	],
	howToUse: {
		name: "How to convert JPG to WebP",
		steps: [
			{ name: "Add the photos", text: "Drop them on Choose JPG photos." },
			{ name: "Set the width", text: "Under Size choose Set width or height and enter the width your page uses, or twice that for sharp phone screens." },
			{ name: "Adjust Quality", text: "Start at 80. Go down to 70 or 60 while the picture still looks right to you." },
			{ name: "Save the WebP files", text: "Download them one by one or together, then replace the pictures on your site." },
		],
	},
	faqs: [
		{ question: "How much smaller is WebP than JPG?", answer: "It depends on the quality you accept. For the test photo it was 55% at quality 80 and 24% at quality 90." },
		{ question: "Does WebP look worse than JPG?", answer: "Not at normal settings. At a low quality WebP looks smooth and slightly blurred, while JPG shows square blocks." },
		{ question: "Do I need to keep the JPG?", answer: "Yes, as your original. If you need another size or format later, make it from that file and not from the WebP." },
		{ question: "Should I use AVIF instead?", answer: "AVIF files are often smaller still, but older browsers cannot show them. This page does not write AVIF." },
		{ question: "Why does it say that my browser cannot write WebP?", answer: "Some browsers can show the format but not save it. Open the page in Chrome, Edge or Firefox." },
	],
	seoDescription: "Convert JPG to WebP for faster web pages. A 1.56 MB photo became 719.7 KB at quality 80. Each row shows what you saved, and warns when a file grew.",
};

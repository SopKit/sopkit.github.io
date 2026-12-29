import type { ManualToolContent } from "../../tool-manual-content";

// Heights below were measured on a 1200 x 900 px photo with the starting settings.
export const content: ManualToolContent = {
	whatItIs: `Add a caption to a photo without covering any of it. The text goes on a colored bar above or below the picture, and the picture grows by the height of that bar.

Take a photo of 1200 × 900 pixels and the caption "Goa, March 2024". The result measures 1200 × 1051: the photo untouched, plus a white strip 151 pixels high with one line of text. A caption of 150 characters on the same photo wrapped into five lines, and the strip grew to 411 pixels to hold them. You never have to work out the space yourself.

## Writing one that helps

A caption earns its place when it says something the picture does not show. "Dog on a beach" is visible. "Bruno, two days after we found him" is not.

- For reports and coursework: a number, what the figure shows, and where it came from.
- For family photos: names from left to right, place and date. Whoever finds the picture in thirty years will thank you.
- For repairs and claims: the date, the room and what is broken.

## Size, lines and line breaks

Text size is a percentage of the width of the picture. At 4%, a line holds roughly 35 letters; go down to 2.5% for longer notes, or up to 7% for a single word. Press Enter in the Caption box where you want a new line, for instance to put the source below the description.

## Bar on the photo or below it?

A bar beside the picture suits anything where the image must stay complete, such as evidence, artwork or a chart. For a big headline across the photo itself, use Add Text to Image. The meme look, with heavy white letters on the picture, has its own page, the Meme Generator.

Text written into an image cannot be read by a screen reader or found by a search engine. On a website, put the same words into the page and the alt text as well.`,
	features: [
		"Puts the text beside the photo, so no part of the picture is hidden",
		"Wraps long captions and makes the bar higher to fit them",
		"Bar above or below, in any color",
		"Five fonts, three alignments and a free text color",
		"Several photos can get the same caption in one run",
	],
	howToUse: {
		name: "How to add a caption to a picture",
		steps: [
			{ name: "Choose the photo", text: "If you add several, all of them get the same text." },
			{ name: "Type the caption", text: "Write it in the Caption box and choose Below the picture or Above the picture." },
			{ name: "Adjust the look", text: "Set Text size, Align, Font, Bar color and Text color." },
			{ name: "Create and download", text: "Press Add caption, look at the preview and press Download." },
		],
	},
	faqs: [
		{ question: "Will the caption cover my picture?", answer: "No. It is added outside the photo, which makes the file taller." },
		{ question: "How do I make a black bar with white text?", answer: "Set Bar color to #000000 and Text color to #ffffff." },
		{ question: "Can I write in Hindi or another script?", answer: "Yes, in any script your device has a font for. The letters come from the fonts installed on it." },
		{ question: "How can I keep the picture square?", answer: "Add the caption first, then open the result in Pad Image to Square, which fills up the sides." },
		{ question: "Can I change the caption later?", answer: "Only from the original photo, because the words become part of the image. Keep that file." },
	],
	seoDescription: "Write a caption on a bar above or below a photo. Long text wraps and the bar grows to fit, so nothing in the picture is covered.",
};

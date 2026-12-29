import type { ManualToolContent } from "../../tool-manual-content";

// Sizes: linkedin.com/help/linkedin/answer/a568217 (profile) and a563309 (page).
// LinkedIn does not publish the area under the profile photo; ours is an estimate.
export const content: ManualToolContent = {
	whatItIs: `Design a LinkedIn banner of 1584 × 396 pixels with your text placed to the right of the profile photo, where it stays readable. A second size, 1512 × 256, is for the cover of a company page.

## The hidden corner

On a profile, the round photo overlaps the lower left of the banner. LinkedIn's help page warns about this without giving measurements, and the overlap differs between a computer and the phone app. The preview therefore marks a generous corner of 568 × 264 pixels. The text area starts at pixel 620 and is 900 wide.

A company page has two trouble spots. The logo sits on the left, and LinkedIn asks to keep details out of the lower right corner. Both are left free by the text area of the second size, and the right one is striped.

## What fits on a strip this low

The shape is 4:1. A line of 25 to 40 characters works well, with a smaller one below it.

- For a job search: the role you want, the city, one skill you want to be found for.
- For self-employed work: who you help and with what, then your web address.
- For a page: the promise in five words, not the company name again. It is printed right below.

People see the banner before they read your headline text. It should answer "am I in the right place?" and nothing more.

## Using a photo

Only one third of the height of a 4:3 photo remains. A skyline, a workbench or a texture survives that. A portrait does not. Drag the photo until the horizon or the main object is in the upper right part, then darken it until the text is easy to read.

## File

The starting design is 52 KB as JPEG and 671 KB as PNG. LinkedIn takes JPG and PNG up to 8 MB for profiles and 3 MB for pages. For logos and flat colors, PNG keeps cleaner edges.`,
	features: [
		"1584 × 396 for a profile and 1512 × 256 for a company page",
		"Marks the corner behind the profile photo, as a cautious estimate",
		"Text area that starts to the right of the photo",
		"Own upload limit for each of the two sizes",
		"Photo strip chosen by dragging, with zoom and darkening",
	],
	howToUse: {
		name: "How to make a LinkedIn banner",
		steps: [
			{ name: "Choose profile or page", text: "Select LinkedIn profile banner or LinkedIn company page cover under Size." },
			{ name: "Enter the text", text: "Fill in Headline and Second line. Longer lines are made smaller until they fit." },
			{ name: "Add the background", text: "Choose two colors, or a photo that still works as a narrow strip." },
			{ name: "Look at the guides", text: "Make sure that nothing you need lies in a striped area, then press Download." },
			{ name: "Upload it", text: "On LinkedIn, open your profile and use the edit button on the banner." },
		],
	},
	faqs: [
		{ question: "What size is a LinkedIn banner?", answer: "1584 × 396 pixels for a personal profile, a shape of 4:1. Company pages use 1512 × 256." },
		{ question: "Why is my banner blurry?", answer: "The original was probably smaller than 1584 pixels wide and got enlarged. This page shows a warning when that happens to your photo." },
		{ question: "Why does the photo hide more on my phone?", answer: "The banner shrinks with the screen, and the profile photo then takes a larger share of it. That is the reason for the big striped corner." },
		{ question: "Can I add my company logo?", answer: "Only as part of the background photo. There is no separate logo layer." },
		{ question: "Do I need a premium account for one banner picture?", answer: "No, a single background picture is part of every profile." },
	],
	seoDescription: "Make a 1584 × 396 LinkedIn banner or a 1512 × 256 page cover. Shows the corner behind your profile photo and keeps your text to the right of it.",
};

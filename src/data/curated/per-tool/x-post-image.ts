import type { ManualToolContent } from "../../tool-manual-content";

// Shapes and limit: help.x.com/en/using-x/posting-gifs-and-pictures and
// docs.x.com/x-api/media/quickstart/best-practices, read 30 December 2026.
export const content: ManualToolContent = {
	whatItIs: `Make a picture for a post on X (Twitter) that is shown whole in the timeline. X displays a single photo in full when its shape lies between 2:1 and 3:4. The three sizes here are all inside that range: 1600 × 900 (16:9), 1200 × 1200 (1:1) and 1200 × 1600 (3:4).

The old advice that everything except 16:9 gets cut is out of date for single pictures. X's help page states no fixed pixel size, only the shape. 1600 × 900 is a common choice because it is sharp on large screens and still a small file.

## When pictures are cropped

- Panoramas wider than 2:1 and tall captures beyond 3:4 are cut in the timeline. Readers see the rest after tapping.
- Posts with several pictures place them next to each other, where they can be cropped. Keep the subject in the middle for those.

## Text on the picture

A post already has its text above the image. Repeating it wastes the space. Good uses are a single number, a quote, a diagram title or the one line that should travel with the picture when somebody saves it.

Screenshots of long text are hard to read in a timeline and cannot be read by a screen reader. Whatever you draw, add a description when you post: X offers an ALT button on every uploaded image.

## Upload limit

Photos may be up to 5 MB. The starting design is 97 KB as JPEG and 1.3 MB as PNG. If a JPEG or WebP were to pass 5 MB, the tool lowers the quality step by step and tells you. For a PNG you get a warning, because a PNG has no quality setting.

## Tall or wide

3:4 takes the most room on a phone. 16:9 suits charts, slides and video stills, which are made in that shape anyway.`,
	features: [
		"16:9, 1:1 and 3:4 sizes, all shown in full as a single picture",
		"File size check against the 5 MB limit after each download",
		"Headline and second line, left, centered or right",
		"Outline that keeps text readable on any photo",
		"Color background when you have no photo",
	],
	howToUse: {
		name: "How to make an image for X",
		steps: [
			{ name: "Select the shape", text: "Choose landscape, square or tall under Size." },
			{ name: "Replace the sample text", text: "Write the line that should stand on its own when the picture is shared." },
			{ name: "Set the background", text: "Pick colors, or add a photo and move it." },
			{ name: "Download and post", text: "Upload the file to your post and fill in the ALT text there." },
		],
	},
	faqs: [
		{ question: "What size should a Twitter image be?", answer: "Any size with a shape from 2:1 to 3:4 is shown in full. 1600 × 900 and 1200 × 1200 are sensible pixel sizes." },
		{ question: "Which file types does X accept?", answer: "JPEG, PNG and GIF, and WebP according to its developer pages. Choose JPEG or PNG if you want to be sure." },
		{ question: "Is this also the size for link previews?", answer: "No. The card under a link uses the og:image of the page, usually 1200 × 630." },
		{ question: "Why does my picture look worse after posting?", answer: "X compresses photos. Large flat areas and small text suffer most, so use big letters." },
		{ question: "Can the picture be animated?", answer: "Not from this page. It saves still images only." },
	],
	seoDescription: "Make an X (Twitter) post image in 16:9, square or 3:4. All three are shown uncropped as a single picture. Checks the 5 MB upload limit.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Shapes, minimum and limit: linkedin.com/help/linkedin/answer/a527229,
// link picture: linkedin.com/help/linkedin/answer/a563309. Read 30 December 2026.
export const content: ManualToolContent = {
	whatItIs: `Make a LinkedIn post picture at 1080 × 1350 (4:5), 1080 × 1080 (1:1) or 1200 × 627 (1.91:1), with a headline, your name and a color or photo behind them.

LinkedIn takes pictures between 3:1 and 4:5. Anything taller than 4:5 is cropped in the feed, so the 3:4 and 9:16 pictures you made for Instagram do not carry over unchanged. The help page suggests a width of 1080 pixels and asks for at least 552 × 276. A file may be 5 MB.

## Which of the three

4:5 gives the text the most room and is the starting choice. The square is a good size for a quote or a portrait with a name under it. 1200 × 627 is what LinkedIn names for the picture of a shared link, so take it when the post should look like a link card, or for a chart that is wide by nature.

## Slides you can swipe

The swipeable posts on LinkedIn are documents, not a set of pictures. To make one, save each slide here in the same shape, join the pictures into one PDF, and upload that as a document.

## A picture that earns its place

The first lines of a LinkedIn post are visible above the image. Let the picture show what the text cannot:

- the result as one number with its unit and year
- before and after, in two short lines
- the question you want answered in the comments

"Revenue up" says little. "Support tickets per week: 340 to 190" is something people can talk about. Use figures you may share, as a picture is easily passed on without its post.

## Example

The starting design, a headline with a name line on a dark blue background, saves as an 86 KB JPEG. As a PNG it is 1.1 MB. Both are far from the limit. Screenshots with small type are the case for PNG.`,
	features: [
		"4:5, square and link-card sizes from LinkedIn's own help pages",
		"Second line for your name, company or source",
		"Automatic line breaks without a single word left over at the end",
		"Photo with adjustable darkening, or a two-color background",
		"JPEG and PNG files checked against the 5 MB limit",
	],
	howToUse: {
		name: "How to make a LinkedIn post image",
		steps: [
			{ name: "Pick a size", text: "Keep portrait 4:5, or choose square or link picture under Size." },
			{ name: "Write two lines", text: "Put the point in Headline and the name or source in Second line." },
			{ name: "Match your colors", text: "Set Background, Glow and Text color, or use a photo of your own." },
			{ name: "Save", text: "Press Download, add the file to your post and describe it in the alt text field." },
		],
	},
	faqs: [
		{ question: "What is the best LinkedIn post size in 2026?", answer: "1080 × 1350 for a picture post. It is the tallest shape that LinkedIn shows without cropping." },
		{ question: "Why does LinkedIn cut off my picture?", answer: "It is taller than 4:5 or wider than 3:1. Fit it to one of the sizes here with Show the whole photo." },
		{ question: "Can I use the same picture for a company page?", answer: "Yes, posts from people and from pages use the same shapes." },
		{ question: "Should I choose WebP?", answer: "Take JPEG or PNG for LinkedIn. WebP is offered for other uses." },
		{ question: "Will my text look blurred after posting?", answer: "Small type suffers when a network compresses the picture. Keep the automatic text size or go larger." },
	],
	seoDescription: "Make a LinkedIn post image at 1080 × 1350, 1080 × 1080 or 1200 × 627 with a headline and photo. Uses the shapes LinkedIn does not crop.",
};

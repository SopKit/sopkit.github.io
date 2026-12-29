import type { ManualToolContent } from "../../tool-manual-content";

// Size rules: help.instagram.com/1631821640426723, read 30 December 2026.
export const content: ManualToolContent = {
	whatItIs: `Make an Instagram post with a headline in one of the four shapes that Instagram keeps uncropped: portrait 1080 × 1350, square 1080 × 1080, tall 1080 × 1440 and landscape 1080 × 566.

All are 1080 pixels wide, because that is the largest width Instagram stores. A wider upload is scaled down to it. The height may be anything from 566 to 1440 pixels, which is 1.91:1 to 3:4. A 9:16 picture is taller than that and loses its top and bottom.

## Square is no longer the obvious choice

The old standard is 1:1. On a phone held upright, a 4:5 post covers a quarter more height than a square, and 3:4 a third more. The page starts with 4:5, which Instagram has accepted for years and which LinkedIn also shows in full.

Your profile page crops the previews to one shape, whatever you post. Keep the headline away from the outer edges so it survives that crop.

## Writing for a thumb that is scrolling

- One idea, up to ten words. The caption can carry the rest.
- Make the first line the reason to stop, not your brand name.
- For a carousel, use the same colors and Align text setting on every slide, and make slide one the question that the others answer.

## Using a photo

A phone photo in 4:3 landscape loses 40% of its width in a 4:5 post. Drag it so the subject stays, or use Show the whole photo with the blurred border. A 1600 × 1200 photo is enlarged to 113% here, which the page points out. An original from any recent phone is large enough.

The darkening slider starts at 50%. Bring it down when the photo has a calm, dark area behind the words.

## Saving

The starting design at 4:5 is 76 KB as JPEG and 1.1 MB as PNG. PNG makes sense for flat drawings, but Instagram compresses the picture again either way.`,
	features: [
		"Four post shapes inside Instagram's range of 1.91:1 to 3:4",
		"Exactly 1080 px wide, so the app has nothing to scale down",
		"Headline breaks into even lines and fills the free area",
		"Photo background with drag, zoom and darkening",
		"Text outline for busy pictures",
	],
	howToUse: {
		name: "How to make an Instagram post",
		steps: [
			{ name: "Pick the shape", text: "Choose portrait, square, tall or landscape under Size." },
			{ name: "Type the words", text: "Edit Headline and Second line. Press Enter in the headline to force a line break." },
			{ name: "Add a background", text: "Use two colors or drop a photo and drag it into position." },
			{ name: "Save and post", text: "Press Download, then upload the file in the app." },
		],
	},
	faqs: [
		{ question: "What is the best size for an Instagram post in pixels?", answer: "1080 × 1350 is a safe pick: full width, tall, and inside the range Instagram accepts without cropping." },
		{ question: "Why does the app crop my picture to a square?", answer: "The crop screen may start on square. Tap the crop icon there and choose the original shape before you continue." },
		{ question: "Can I make a carousel here?", answer: "Yes, one slide at a time. Keep the same shape for all slides, so that none of them is cropped to match the others." },
		{ question: "Should I upload a 4K picture?", answer: "It brings nothing. Anything wider than 1080 px is reduced, and you do not control how." },
		{ question: "Is this page connected to Instagram?", answer: "No. It makes a picture file on your device and never asks for your account." },
	],
	seoDescription: "Make an Instagram post at 1080 × 1350, 1080 × 1080, 3:4 or landscape with a headline and photo. Stays within the shapes the app does not crop.",
};

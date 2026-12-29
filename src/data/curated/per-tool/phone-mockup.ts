import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Put an app or website screenshot inside a phone. The phone is drawn around your picture in the same proportions, so nothing is stretched and the screen content stays at full resolution.

A capture of 1170 × 2532, a common phone size, gives a phone of 1272 × 2612, and 1450 × 2790 with the background that is set at the start.

## The phone fits the picture

There is no fixed model. The frame takes the shape of what you upload: a tall capture makes a tall phone, a short one a short phone, and a landscape capture makes a phone lying on its side. For a realistic result, use a full-screen capture from a real phone, not a cropped piece.

For a website, open it on your phone and take a screenshot, or use the device mode in your browser's developer tools at 390 × 844 with a pixel ratio of 3.

## Rounded corners hide a little

The screen corners are rounded by an eighth of its width, as on current phones. On a real phone screenshot this only cuts background. On a picture with text in the corner it can cut that text.

## Camera cut-out

None is the safe choice, because a cut-out covers part of your picture. Phones leave the middle of the status bar empty for the camera, so Round hole or Pill looks right on a capture from such a phone. On a picture without a status bar it lands on your headline.

## Long page captures

A full-page capture makes an absurdly long phone. Set Long screenshots to First screen only (19.5:9), and the tool keeps the top part, the way a visitor sees the page before scrolling. A 1080 × 6000 capture then shows its first 2340 rows.

## App stores

Check the rules before you upload a framed picture as a store screenshot. Each store has its own sizes, and this page does not produce them. It is made for websites, pitches, posts and case studies.`,
	features: [
		"Frame follows the shape of the capture, upright or lying down",
		"Black or silver body with side buttons",
		"No camera, a round hole or a pill-shaped cut-out",
		"Shows only the first screen of a long page capture",
		"Transparent background for layering several phones in a slide",
		"Full-resolution PNG",
	],
	howToUse: {
		name: "How to make a phone mockup",
		steps: [
			{ name: "Take a clean capture", text: "Use a full charge, no notifications and a neutral time if you want it tidy." },
			{ name: "Upload it", text: "Drop the picture on the upload area." },
			{ name: "Style the phone", text: "Pick Phone color and Camera cut-out." },
			{ name: "Choose the surroundings", text: "Set the background type, its colors and the space." },
			{ name: "Export", text: "Press Make mockup and save the picture with the Download button." },
		],
	},
	faqs: [
		{ question: "Which phone model is it?", answer: "None in particular. It is a plain shape without a brand, so it does not look dated when the next model appears." },
		{ question: "Can I show two phones side by side?", answer: "Make each with a transparent background and place them on one slide, or join the two files with the side by side tool." },
		{ question: "Can it show the phone at an angle?", answer: "No, only straight from the front." },
		{ question: "Does it work for Android and iPhone captures?", answer: "Yes. Only the proportions of the picture matter, not where it came from." },
		{ question: "Why does my tablet screenshot look like a wide phone?", answer: "The frame uses phone corners and a thin edge whatever the shape. For a 4:3 picture the laptop frame or a plain rounded frame looks better." },
	],
	seoDescription: "Put an app or website screenshot in a phone frame that fits its shape. Black or silver, optional camera cut-out, transparent background, sharp PNG.",
};

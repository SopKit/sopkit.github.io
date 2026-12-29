import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Show a website or program on a laptop. Add a screenshot and the tool draws a screen edge with a small camera above it, and the base of an open laptop below, seen from the front.

From a 1440 × 900 capture you get a laptop of 1746 × 1005, because the base is wider than the lid. With the starting background the file is 1990 × 1249.

## The right screenshot

Laptop screens are usually 16:10 or 16:9. Set your browser window to 1440 × 900 or 1280 × 800 and capture only the page. The device mode in the browser's developer tools has a field for the size and a command to capture a screenshot.

- Too wide, and the laptop looks like a slab. Ultrawide monitors are the usual cause.
- Too tall, and the lid becomes a tower. Choose First screen only (16:10) under Long screenshots to keep just the top of the page.
- Portrait captures belong in a phone, not here.

With the first screen option, a page capture of 1080 × 6000 keeps its top 675 rows.

## Text size matters more than the frame

A mockup is often shown 600 to 800 px wide. A 1440 px page is then shrunk to about half, and 16 px body text to 7 to 9 px, too small to read. Zoom the page to 125% or 150% before capturing, or narrow the window, so that headlines still work at the final size.

## Colors

Silver stands out on dark and strong backgrounds, Dark gray on light ones. When Transparent is selected, both work on a page with a light and a dark theme, though the shadow is hard to see on black.

The design is made up: no maker's name, no keyboard and no logo on the lid. Placing your own work on it raises no question about someone else's product photo, which is a common problem with downloaded mockup templates.`,
	features: [
		"Lid, camera, finger notch and base drawn in proportion to your screenshot",
		"Silver or dark gray body",
		"Crops a long page to its first 16:10 screen, if you ask for it",
		"Screenshot stays at its original pixel size",
		"Gradient, one color or transparent background with an optional shadow",
	],
	howToUse: {
		name: "How to put a website on a laptop",
		steps: [
			{ name: "Capture the page", text: "Use a window of about 1440 × 900 without tabs and bookmarks." },
			{ name: "Add the file", text: "Drop it on the upload area or paste it." },
			{ name: "Adjust", text: "Choose Laptop color, and First screen only for a long capture." },
			{ name: "Download", text: "Press Make mockup, check the result and save the PNG." },
		],
	},
	faqs: [
		{ question: "Can it load my website from its address?", answer: "No, it needs a picture. The page never visits other sites." },
		{ question: "Is there a version with the keyboard visible?", answer: "No. The laptop is shown straight from the front, where only the edge of the base is seen." },
		{ question: "How do I show laptop and phone together?", answer: "Export both with a transparent background, then overlap them in your slide or page layout." },
		{ question: "Why is my file larger than the screenshot?", answer: "The frame and background add pixels, and a gradient compresses less well than a flat color. One color gives a smaller PNG." },
		{ question: "May I use the picture in advertising?", answer: "The drawn laptop, yes. You also need the right to use everything in the screenshot, such as photos and logos of others." },
	],
	seoDescription: "Show a website screenshot on a laptop. Keeps your picture at full size, crops long pages to the first screen, silver or dark gray, transparent PNG.",
};

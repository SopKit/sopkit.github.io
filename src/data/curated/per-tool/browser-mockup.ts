import type { ManualToolContent } from "../../tool-manual-content";

// Measurements are from a 1440 x 900 px and a 300 x 400 px screenshot run through the tool.
export const content: ManualToolContent = {
	whatItIs: `Put a screenshot in a browser window: a title bar with three round buttons, an address field with the web address you type, rounded corners, a soft shadow and a plain background behind it. It is the quick way to make a bare capture look like a website in a slide, a portfolio or a README.

A 1440 × 900 screenshot with the starting settings gives a picture of 1612 × 1124. The capture itself is not resized. The 52 extra pixels of height are the toolbar, and the 86 on each side are the background.

## What you can change

- Web address appears centered in the field, exactly as typed. An address that is too long is shortened in the middle, so the domain at the front and the page at the end stay readable. Leave it empty for a blank field.
- Browser window is light or dark. Match it to the page: a dark site in a light window looks cut out.
- Background can be any color, or Transparent, for placing the window on your own slide or web page.
- Space around the window is a share of the screenshot's width. At 0 the window fills the picture to the edge, and the shadow has no room.

The toolbar is scaled to the screenshot. A capture from a phone gets a small one and a capture from a 4K monitor gets a large one, so the window looks the same whichever you start from.

## Getting a clean screenshot first

The tool adds a window, so capture the page only, without your own browser's tabs and bookmarks. In Chrome, Edge and Firefox the developer tools have a command for this. Set the browser window to a normal width, about 1280 to 1440 pixels, before you capture. A page captured at full width on a large monitor ends up with tiny text once it is in a slide.

Before you publish, look through the capture for names, email addresses and open tabs you did not mean to show.

## The window is generic

It has no logo and does not copy a particular browser, and the buttons on it are only drawn. For a window in the style of macOS or Windows, or a phone or laptop around the picture, there are separate tools on this site.

Do not use a mockup to pass off a page as something it is not. The address field shows what you type, and it proves nothing about where the page came from.`,
	features: [
		"Draws a browser window with an address field around your screenshot",
		"Light or dark window, any background color, or a transparent background",
		"Keeps the screenshot at its original resolution",
		"Scales the toolbar to the screenshot, so small and large captures look alike",
		"Adjustable space around the window and a shadow you can turn off",
		"Saves a PNG, so text in the screenshot stays sharp",
	],
	howToUse: {
		name: "How to make a browser mockup",
		steps: [
			{ name: "Add the screenshot", text: "Drop the file on the upload area, or copy a capture and paste it with Ctrl+V or Cmd+V." },
			{ name: "Type the address", text: "Fill in Web address, for example yoursite.com/pricing." },
			{ name: "Choose the look", text: "Set Browser window, Background and Space around the window." },
			{ name: "Create it", text: "Press Make mockup and then Download." },
		],
	},
	faqs: [
		{ question: "Can I make the background transparent?", answer: "Yes. Set Background to Transparent and only the window and its shadow remain." },
		{ question: "Does it take the screenshot for me?", answer: "No. You add a picture you already have; the page does not load websites." },
		{ question: "Can I show a full-page screenshot?", answer: "Yes, a long capture gets a long window. For a slide, crop it to the first screen beforehand, because a tall picture becomes very narrow." },
		{ question: "Why is the text in my mockup blurry?", answer: "The picture is being shrunk where you placed it. Capture a narrower browser window so that the text is larger to begin with." },
		{ question: "Can I use the picture commercially?", answer: "The window drawing is generic and you may use it anywhere. The rights to what is in the screenshot are a separate matter." },
	],
	seoDescription: "Put a screenshot in a clean browser window with your own web address. Light or dark, any background or transparent, saved as a full-size PNG.",
};

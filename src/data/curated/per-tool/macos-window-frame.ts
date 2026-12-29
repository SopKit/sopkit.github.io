import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Give a screenshot the look of a Mac app window: a slim title bar with red, yellow and green buttons on the left, a centered title, rounded corners and a shadow on a background you choose.

It is meant for captures that have no window around them: a cropped part of the screen, a picture from Linux or Windows, a rendered design or a terminal log.

## If you are on a Mac, try this first

macOS can take the real window. Press Shift+Command+4, then the space bar, and click a window. You get the window with its own title bar and a transparent shadow. Use this page when that is not possible, or when you want the window to have a different title or a colored background.

## What gets added

A 1440 × 900 capture with no space around it becomes 1440 × 934. The 34 extra pixels are the title bar, and nothing at the sides is covered. The bar grows with the capture, so the same picture taken on a 4K screen (3840 × 2160) gets a bar of 90 px and looks the same when both are shown at one size.

The lower corners of the capture are rounded off by a few pixels, as in a real window. If something important sits right in the corner, add a small margin to the capture first.

## Light or dark bar

Match the bar to the top of your screenshot. A dark editor under a light bar looks pasted together. Window title can stay empty, which many apps do too. A title that is too long is cut with three dots before it reaches the buttons.

## Backgrounds for different uses

- For a README or a web page: Transparent, so the window also works on a dark theme.
- For a slide: One color, taken from the template.
- For a post: the two-color gradient, with 7% to 10% of space.

The buttons are only drawn, and the design is generic. It is not made or approved by Apple.`,
	features: [
		"Title bar with three colored buttons and an optional centered title",
		"Light and dark versions",
		"Scales with the capture, from a small crop to a 4K screen",
		"Gradient, single color or transparent background",
		"Shadow you can switch off and adjustable space around the window",
		"PNG output at the resolution of the original",
	],
	howToUse: {
		name: "How to add a Mac window to a screenshot",
		steps: [
			{ name: "Add the picture", text: "Drop or paste the capture. Crop away any other window frame before you do." },
			{ name: "Fill in the bar", text: "Type a Window title or leave it empty, and choose Light or Dark under Title bar." },
			{ name: "Set the background", text: "Choose the type and colors, and the space around the window." },
			{ name: "Save it", text: "Press Make mockup, then Download." },
		],
	},
	faqs: [
		{ question: "Can I get only the window, with nothing around it?", answer: "Set the space to 0 and Background to Transparent. The file then ends at the window's edge, with clear corners." },
		{ question: "Does it add an address bar?", answer: "No. For a web page with an address field, use the browser mockup tool instead." },
		{ question: "Can I use it for code?", answer: "Yes, for a picture of code you already have. To turn text into a colored code picture, use the code to image tool." },
		{ question: "Why is there almost no shadow?", answer: "The shadow is made smaller when there is little space around the window. Raise the percentage and it comes back." },
		{ question: "Do the buttons use the exact macOS colors?", answer: "They are close, not official values. The bar is drawn to look familiar, not to copy one version of the system." },
	],
	seoDescription: "Put a screenshot in a Mac style window with red, yellow and green buttons, a title and a shadow. Light or dark bar, transparent background, PNG.",
};

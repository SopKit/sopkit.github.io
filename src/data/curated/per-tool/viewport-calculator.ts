import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a size in pixels and this converter gives the same length in vw, vh, vmin and vmax for the screen you name. It also goes the other way, from any of the four viewport units back to pixels.

A viewport unit is one hundredth of the browser window: 1vw of its width, 1vh of its height. vmin follows the shorter side, and vmax the longer one.

## PX to VW

Divide the pixels by the width of the design and multiply by 100. For 24px in a layout that is 1440 pixels wide:

24 / 1440 × 100 = 1.6667vw

The full answer for a window of 1440 × 900 is 1.6667vw, 2.6667vh, 2.6667vmin and 1.6667vmax. The height is the shorter side here, so vh and vmin agree.

## VW to PX

Multiply by the width and divide by 100. 5vw on the same screen is 72px. On a phone with a width of 390 pixels it is only 19.5px, which is the whole point of the unit and also its main risk.

## Widths to calculate with

- Use the width of your design file when you copy sizes from it. 1440 and 1920 are common for desktop, 375, 390 and 393 for phones.
- Enter CSS pixels and not the physical resolution. A phone sold with 1179 × 2556 pixels has a viewport 393 pixels wide, because each CSS pixel covers three physical ones.

## Where these units cause trouble

- 100vw includes the vertical scrollbar in most desktop browsers. On Windows, an element that wide makes the page scroll sideways by about 15 pixels. Use width: 100% for full-width sections.
- On phones, 100vh is measured with the browser bars hidden, so the bottom of a full-screen section can be out of sight. 100dvh follows the visible height, and 100svh uses the smallest one.
- Text set only in vw does not grow when a reader zooms in. Combine it with rem, as in font-size: calc(1rem + 1vw).
- Borders and small gaps set in vw turn into blurry fractions. Leave them in px.

## What is not covered

The result is exact for one window size only, and four decimals are shown. For a length that should run between a minimum and a maximum, you need clamp() with two sizes and two widths. Container units such as cqw work with the same formula if you enter the width of the container in place of the viewport.`,
	features: [
		"Converts px to vw, vh, vmin and vmax in one step",
		"Converts vw, vh, vmin or vmax back to pixels and to the other units",
		"Any window size, with width and height entered separately",
		"Decimals and negative values, for example for margins",
		"Results to four decimal places with a copy button",
	],
	howToUse: {
		name: "How to convert px to vw",
		steps: [
			{ name: "Enter the value", text: "Type the number in Value to convert and choose its Unit, for example px." },
			{ name: "Set the screen", text: "Enter the Viewport width (px) and Viewport height (px) of your design." },
			{ name: "Convert", text: "Press Convert. The first line is the value in pixels, followed by vw, vh, vmin and vmax." },
		],
	},
	faqs: [
		{ question: "How many pixels is 1vw?", answer: "One hundredth of the window width: 14.4px at 1440, 19.2px at 1920 and 3.9px at 390." },
		{ question: "What is 16px in vw?", answer: "It depends on the width: 1.1111vw at 1440 pixels, 0.8333vw at 1920 and 4.2667vw at 375." },
		{ question: "What is the difference between vw and %?", answer: "A percentage refers to the parent element, and vw always refers to the window. Inside a narrow column, 50% is half of that column, while 50vw is still half the screen." },
		{ question: "Should I use vh, dvh or svh?", answer: "Use svh when a button at the bottom must always be visible, and dvh when the section should follow the bars as they hide. Plain vh is fine on desktops." },
		{ question: "Can a whole layout be built in vw?", answer: "It can, but everything then scales like a picture, and text gets too small on phones and too large on big monitors. Use it for single elements such as hero headings and wide gaps." },
	],
	seoDescription: "Convert px to vw, vh, vmin and vmax for any window size, or viewport units back to pixels. 24px on a 1440 px wide screen is 1.6667vw.",
};

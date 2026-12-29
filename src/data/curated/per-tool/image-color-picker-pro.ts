import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Open a picture, click the spot you want, and its color appears as HEX, RGB, HSL, HSV and CMYK codes. The HEX code goes straight to your clipboard, and the other four each have a copy button. A sample landscape is loaded at the start, so you can try a click before choosing a file of your own.

The small square above the picture is a magnifier. It shows 11 × 11 pixels around the crosshair at ten times their size, with a frame around the pixels that will be read. This matters more than it sounds: text, logos and photos have soft edges, and one pixel to the side can be a different color.

## Exact pixel or average

The Sample area menu decides how many pixels are read.

- Exact pixel suits flat graphics, screenshots and logos.
- 3 × 3, 5 × 5 and 11 × 11 average the square around the crosshair. Use them on photos, where sensor noise and JPG compression make neighboring pixels differ.

An average taken across an edge gives a color that is not in the picture. With an 11 × 11 square on the line between pure red and pure green, six columns of red and five of green came out as the olive #8B7400. Move into the middle of an area before you average.

## One color in five notations

Clicking a blue bar in a test picture gave these values:

- HEX: #3366CC
- RGB: rgb(51, 102, 204)
- HSL: hsl(220, 60%, 50%)
- HSV: 220°, 75%, 80%
- CMYK: 75%, 50%, 0%, 20%

HEX and RGB are the same three numbers written in base 16 and base 10. HSL and HSV both start with the hue angle but measure strength and brightness differently, so do not swap their percentages. The CMYK line is plain arithmetic from RGB. A print shop converts with a profile for its ink and paper, so expect other numbers from professional software.

## Working without a mouse

Click or tab to the picture and use the arrow keys to move one pixel, or hold Shift to move ten. Enter picks. On a phone, tap near the spot, correct with the four arrow buttons and press Pick.

## Things that change the code you get

- Pictures with a wide-gamut profile, such as many iPhone photos, are converted to sRGB. The codes are right for web use but can differ from an app that reads the original profile.
- Pictures above 24 megapixels are scaled down first, and a message says so. Fine detail blends slightly.
- Half-transparent pixels add an opacity: a red at 50% reads #FF000080.
- HEIC photos do not open in most browsers. Convert them to JPG first.
- Main colors in the picture lists up to eight colors that represent large areas. They come from grouping similar pixels, so a listed code can be off by a few steps from any real pixel.`,
	features: [
		"Codes in HEX, RGB, HSL, HSV and CMYK for every color you pick",
		"Magnifier with 11 × 11 pixels at ten times their size and the exact x and y position",
		"Reads one pixel or the average of a 3 × 3, 5 × 5 or 11 × 11 square",
		"Arrow keys and on-screen arrow buttons for moving one pixel at a time",
		"List of the last 24 colors you picked, with one button to copy them all",
		"Up to eight main colors found in the picture",
		"Pick from the screen in browsers that have an eyedropper, such as Chrome and Edge on a computer",
	],
	howToUse: {
		name: "How to get a color code from an image",
		steps: [
			{ name: "Open the picture", text: "Choose, drop or paste a JPG, PNG, WebP, GIF, AVIF, BMP or SVG file." },
			{ name: "Set the sample area", text: "Leave Sample area on Exact pixel for graphics, or choose an average for photos." },
			{ name: "Pick the color", text: "Move over the picture while watching the magnifier, then click. The HEX code is copied at once." },
			{ name: "Copy another notation", text: "Under Picked color, press the copy button beside RGB, HSL, HSV or CMYK, or use Copy all for the whole list." },
		],
	},
	faqs: [
		{ question: "How do I find the HEX code of a color in a screenshot?", answer: "Copy the screenshot, paste it on this page with Ctrl+V or Cmd+V, and click the color. The code is copied as you click." },
		{ question: "Why is the code slightly different from the brand color I expected?", answer: "JPG compression and scaling change pixels by a few steps, and picking at the edge of a shape mixes in the background. Use a PNG or SVG original if you can and click well inside the shape." },
		{ question: "Can I use the CMYK values for printing?", answer: "Treat them as a rough start. They ignore ink, paper and printing profile, so let the printer or a color-managed program do the final conversion." },
		{ question: "Can I pick a color from outside the picture?", answer: "Yes, in Chrome, Edge and Opera on a computer. Press Pick from the screen and click anywhere, including other windows; the button is missing in browsers without this feature." },
		{ question: "Is my picture uploaded?", answer: "No. The browser draws the file on this page and reads the pixels there." },
	],
	seoDescription: "Click a spot in your picture and copy its HEX, RGB, HSL, HSV or CMYK code. An 11 × 11 pixel magnifier and arrow keys help you hit the exact pixel.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Inverting an image swaps every color for its opposite: black becomes white, blue becomes yellow, and a photo turns into its negative. Add the picture, press Invert image and download it. Run the result through once more and you have the original colors back.

## The rule behind it

Each pixel has a red, a green and a blue value from 0 to 255. The tool replaces each one with 255 minus itself. The color (10, 20, 30) becomes (245, 235, 225), pure red (255, 0, 0) becomes cyan (0, 255, 255), and middle gray 128 becomes 127, so grays in the middle hardly move. Transparency is not touched: a black logo on a clear background becomes a white logo on a clear background.

## Brightness only: dark mode for a screenshot

The second choice under Invert turns light into dark but leaves each color recognizable. Red stays red, a white page becomes black, and black text becomes white.

Compare a brown, (200, 100, 50). The photo negative gives (55, 155, 205), a blue. Brightness only gives (205, 105, 55), still brown, because its lightness is close to the middle. Navy (10, 20, 30) becomes a pale blue, (225, 235, 245). Use it for charts, maps, diagrams and code screenshots where a red line has to stay red.

## Scanned film negatives

A black-and-white negative on a scanner or light table becomes a normal picture with Colors (photo negative). It usually needs more contrast afterwards.

Color negative film is different. The film base has an orange tint, and inverting it leaves a strong blue cast. This tool does not correct that. Fix the color balance in a photo editor, or use the negative setting of your scanner software.

## Other reasons to invert

- White logo or icon from a black one, for a dark background.
- A dark diagram that should not waste ink when printed.
- Checking a mask, stencil or X-ray view from the other side.
- Finding dust and faint marks, which are easier to see as light on dark.

## JPG and repeated runs

PNG goes back and forth without any loss. A JPG is compressed again on every save, so invert it twice and you get the right colors with slightly more artifacts. Choose PNG under Output format when the exact values matter.`,
	features: [
		"Exact negative: every channel becomes 255 minus its value",
		"Brightness only mode that flips light and dark and keeps the hues",
		"Clear backgrounds stay clear in PNG and WebP",
		"Reversible: a second run on a PNG restores the original",
		"Several images per run",
		"Choice of PNG, JPEG, WebP or the format of the original",
	],
	howToUse: {
		name: "How to invert the colors of an image",
		steps: [
			{ name: "Add the image", text: "Drop, browse or paste it. A screenshot from the clipboard works too." },
			{ name: "Choose what to invert", text: "Colors (photo negative) for a true negative, Brightness only (keep the hues) for a dark version of a chart or page." },
			{ name: "Run it", text: "Press Invert image and check the preview." },
			{ name: "Save", text: "Press Download. Take PNG if you may want to invert it back later." },
		],
	},
	faqs: [
		{ question: "How do I make a black logo white?", answer: "Use Colors (photo negative) and save as PNG. Black becomes white, and the transparent area stays transparent." },
		{ question: "Why does my color negative come out blue?", answer: "The orange film base turns blue when it is inverted. It needs a color correction after the inversion." },
		{ question: "Does inverting change the image quality?", answer: "The calculation loses nothing. Saving as JPG or lossy WebP does, a little each time." },
		{ question: "Can I invert only a part of the picture?", answer: "No, the whole picture is changed. Crop the part first, invert it, and place it back in an editor." },
		{ question: "Is this the same as the invert setting on my phone?", answer: "The phone setting changes what the screen shows. This makes a new file with inverted colors that looks the same for everyone." },
		{ question: "Why did gray areas stay gray?", answer: "The opposite of 128 is 127. Tones near the middle have almost no distance to travel." },
	],
	seoDescription: "Invert the colors of an image to make or reverse a negative, or flip only the brightness so hues stay. Clear backgrounds stay clear. Saves PNG or JPG.",
};

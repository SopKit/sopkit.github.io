import type { ManualToolContent } from "../../tool-manual-content";

// Values checked by hand with eight pixels of known color and opacity; blend formula: https://www.w3.org/TR/png-3/ (alpha channel processing)
export const content: ManualToolContent = {
	whatItIs: `The alpha channel of a PNG stores how solid each pixel is, from 0 (see-through) to 255 (solid). This tool does three things with it: it saves it as a grayscale picture, fills the transparent areas with a color, or turns transparency inside out.

## Extract alpha

You get a grayscale PNG in which white is solid, black is clear and grey is in between. That is a mask, ready for a layer mask in an editor, a game engine or a 3D program. Colors play no role: a white logo and a red one with the same outline give the same mask.

The result also shows flaws that are invisible on a white page, such as faint specks around a cut-out subject or a shadow that ends in a hard line.

## Flatten transparency

The picture is laid on the color you choose under Background for flattening, and the alpha channel is gone. Half-clear edges are blended with that color, so pick the one the picture will stand on. A red pixel with an opacity of 128 on white becomes 255, 127, 127, a pink; on black it would be a dark red. Use it for places that turn transparency black, or that reject files with an alpha channel.

## Invert alpha

Solid becomes clear and clear becomes solid. Applied to a cut-out, it leaves the surroundings and makes a hole where the subject was. What appears there depends on the file: many programs store plain black in fully clear pixels, while others keep the old background, and in that case it comes back into view. This is worth knowing before you share a cut-out, since the "removed" background may still be in the file.

## A quick count

Each run says how much of the original is transparent. For a logo of 600 × 300 pixels the line read: 111,503 of 180,000 pixels are fully transparent and 7,485 are partly transparent. The second number belongs to the soft edges. If both are 0, the PNG has no transparency, and a "transparent" background that shows as squares is painted into the picture.

## Exact values

The tool reads the PNG itself and not through the browser's drawing surface, which can shift colors in nearly clear pixels. It takes one still PNG of up to 8 million pixels and 64 MB. JPG has no alpha channel. WebP and GIF have to be converted to PNG first, and an animated PNG has to be split into frames.`,
	features: [
		"Saves the alpha channel as a grayscale mask",
		"Fills transparent areas with a color of your choice",
		"Swaps clear and solid areas",
		"Counts the pixels that are fully and partly transparent",
		"Works on the stored values, so nearly clear pixels keep their exact color",
		"Handles color, grayscale and palette PNG files",
	],
	howToUse: {
		name: "How to work with the alpha channel of a PNG",
		steps: [
			{ name: "Add a PNG", text: "Drop one still picture on the upload box." },
			{ name: "Choose the Operation", text: "Extract alpha makes a mask, Flatten transparency fills the background, and Invert alpha swaps clear and solid." },
			{ name: "Set the color", text: "Background for flattening is used by Flatten transparency only. The other two ignore it." },
			{ name: "Run it and download", text: "The preview shows a pattern of squares where the result is transparent." },
		],
	},
	faqs: [
		{ question: "How do I check if a PNG has transparency?", answer: "Run any of the three operations and read the count. If no pixel is fully or partly transparent, the picture is solid." },
		{ question: "What is an alpha mask used for?", answer: "It tells another program where a picture is solid. Editors use it as a layer mask, and 3D programs use it for leaves, fences and decals." },
		{ question: "How do I give a transparent PNG a white background?", answer: "Choose Flatten transparency and leave the color at white. The file no longer has an alpha channel afterwards." },
		{ question: "Can I get the transparency back after flattening?", answer: "No. Edges and background are mixed into one color. Keep the original file." },
		{ question: "Can it make a background transparent?", answer: "No, it only works with transparency that is already there. A background remover creates it." },
	],
	seoDescription: "Extract the alpha channel of a PNG as a grayscale mask, fill transparency with a color, or invert it. Counts clear pixels. Still PNG, up to 8 MP.",
};

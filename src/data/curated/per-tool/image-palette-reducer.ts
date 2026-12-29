import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter a number from 2 to 256, and the palette reducer redraws your picture with at most that many colors. You get a small indexed PNG, plus a list of the colors it used and how much of the picture each one covers.

People use it for three things: making PNG files light, preparing art for screen printing, embroidery or pixel games, and finding the main colors of a picture.

## A screenshot with 16 colors

Our 1920 × 1080 screenshot contained 367 colors, most of them in-between shades at the edges of letters. Reduced to 16 it went from 172.5 KB to 55.2 KB, and the text was still sharp. The list started like this:

- 78.4% #FFFFFF, the background
- 7.8% #1F1F1F, the text
- 5.0% #22419A, the blue title bar

You can copy these codes straight into a style sheet.

## Photos and dithering

A photo of a purple flower (1283 × 1657 pixels, more than 65,536 colors) shows what dithering does. At 256 colors with dithering it was hard to tell from the original, at 981.5 KB instead of 2.43 MB. With 16 colors it dropped to 448.5 KB and looked like a printed comic: petals in fine dots, brown shadows turned gray.

Dithering scatters dots of two colors so that the eye mixes a third. It hides hard bands in skies and skin. It also adds noise, which makes the file larger, so leave it off for logos, charts and text.

## How the colors are chosen

The tool sorts the pixels into groups of similar color and joins the two closest groups again and again until your number is reached. Large areas therefore win. A small red button in a gray picture can lose its red at 4 colors. If that happens, raise the number by a few.

A picture that already has fewer colors than you allow is not changed at all. The file then only gets packed better: a test image with four flat colors went from 423 to 148 bytes.

## Transparency

Fully clear pixels stay clear and count as one color. Soft edges need many half-transparent shades, so up to 32 colors they are made hard, and the result says so. With 33 or more they stay soft. A logo with 255 shades came down to 6 this way, and from 28.2 KB to 9.6 KB.`,
	features: [
		"Any number of colors from 2 to 256",
		"Color list with hex codes and the share of each",
		"Optional dithering for photos and gradients",
		"Real indexed PNG output, not a full-color file with fewer shades",
		"No change to pictures that are already within the number",
		"Says how many colors the original had, up to 65,536",
	],
	howToUse: {
		name: "How to reduce the colors of an image",
		steps: [
			{ name: "Add an image", text: "PNG, JPG, WebP and HEIC work. Screenshots, logos and drawings suit it best." },
			{ name: "Enter the maximum number of colors", text: "Try 16 for graphics and 256 for photos." },
			{ name: "Decide on Dithering", text: "On for photos and gradients, off for flat areas and text." },
			{ name: "Press Reduce colors", text: "Check small colored details in the preview." },
			{ name: "Download or copy", text: "Save the PNG, or copy the color list below the picture." },
		],
	},
	faqs: [
		{ question: "Why did I get fewer colors than I asked for?", answer: "The number is an upper limit. A logo made of two flat colors does not gain anything from eight." },
		{ question: "Can I choose the colors myself?", answer: "No, they are taken from the picture. For thread or ink colors, use the list to find the nearest ones in your chart." },
		{ question: "Why is the result a PNG and not a JPG?", answer: "JPG cannot store a palette. Saving the result as JPG would bring thousands of in-between colors back." },
		{ question: "How many colors does a GIF allow?", answer: "256 for each frame. With 256 or fewer here, you can turn the PNG into a GIF without losing another color, as long as it has no half-transparent edges." },
		{ question: "Is this the same as posterizing?", answer: "Not quite. Posterizing cuts each channel into equal steps, whatever the picture shows. This tool picks the colors that occur most." },
	],
	seoDescription: "Reduce an image to 2 to 256 colors and get an indexed PNG plus hex codes with their share. A 173 KB screenshot fell to 55 KB with 16 colors in our test.",
};

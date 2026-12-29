import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Sharpening makes a slightly soft photo look crisp by raising the contrast along its edges. Add the photo, press Sharpen, and compare it at full size. It helps with pictures that lost bite when they were resized, scanned or taken with a small camera. It cannot rescue a photo that is badly out of focus or shaken.

## What the tool really does

The method is called unsharp mask. The program makes a blurred copy in memory, subtracts it from the original to find the detail, and adds that detail back. At an edge, the dark side becomes darker and the light side lighter.

Here is one edge, gray 100 next to gray 150, with the default Amount of 100% and Radius of 1:

- Dark side, from far to near: 100, 97, 85
- Light side, from near to far: 165, 153, 150

The step at the edge grew from 50 to 80 levels. By the third pixel nothing changed. That is all the "extra sharpness" there is. No detail was added.

## The three settings

Amount (%) is how much of the difference is added. 50 to 150 is normal. At 0 nothing happens.

Radius (px) is how wide the change around an edge is. Use 0.5 to 1 for pictures on a website, 1 to 2 for photos straight from a phone, and 2 to 4 for large prints seen from a distance. With radius 3, the third pixel from the same edge still changed, to 90 on the dark side and 160 on the light side. That wide band is what people see as a halo.

Leave differences below (0-255) protects smooth areas. Sky, skin and JPG noise differ by only a few levels from pixel to pixel. At 2 they stay almost untouched. Raise it to 5 or 8 for a noisy photo.

## Signs that it is too much

- A pale line runs along roofs, branches or shoulders.
- Skin shows every pore, and hair looks like wire.
- Squares of 8 × 8 pixels appear, which are JPG blocks that were invisible before.

Lower the amount first, then the radius.

## Order of work

Sharpen last. Resizing softens a picture again, so bring it to its final size, then sharpen for that size. Do not sharpen a file twice: the second run sharpens the halos of the first. Save the result once, as the file gets larger when edges become harder.

The tool works on brightness and adds the same change to red, green and blue. Colors along an edge therefore do not shift, a common flaw when each channel is sharpened alone.`,
	features: [
		"Unsharp mask with amount, radius and a limit for smooth areas",
		"Works on brightness, so edges get no colored fringes",
		"Amount up to 500% for special cases such as text in scans",
		"No artificial line around the frame of the picture",
		"Batch use for a set of resized photos",
		"Keeps the format and the exact size of the original",
	],
	howToUse: {
		name: "How to sharpen a photo",
		steps: [
			{ name: "Bring it to its final size", text: "Resize first. Sharpening before resizing is mostly lost." },
			{ name: "Load it and press Sharpen", text: "The defaults are Amount 100, Radius 1 and a limit of 2." },
			{ name: "Look at 100% size", text: "Open the download and check edges and skin, not only the small preview." },
			{ name: "Correct the settings", text: "Lower Amount (%) if you see halos. Raise the limit if noise appears." },
		],
	},
	faqs: [
		{ question: "Can this fix a blurry photo?", answer: "Only a slightly soft one. When focus or camera shake has spread the detail over many pixels, sharpening just gives you hard edges on a blurry picture." },
		{ question: "Does it make the resolution higher?", answer: "No. Width and height stay the same. More pixels need an upscaler, and those pixels are estimates." },
		{ question: "What are good values for a photo on a website?", answer: "Amount 80 to 120 and radius 0.5 to 1, after you have resized it." },
		{ question: "Why is there a white outline around objects?", answer: "That is a halo from too much amount or too large a radius. Go back to a radius of 1." },
		{ question: "Is there AI in it?", answer: "No. It is a fixed calculation with your three numbers, so the same settings always give the same result." },
		{ question: "Can I sharpen a scan of text?", answer: "Yes. Try an amount of 200 with radius 1. For pure black letters, follow it with a threshold." },
	],
	seoDescription: "Sharpen a photo with amount, radius and a limit that protects skin and sky. See what the numbers do to a real edge and what sharpening cannot fix.",
};

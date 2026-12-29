import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This generator makes a small tile of random grain as a PNG, with a ready CSS snippet to repeat it across a whole page. Choose a background color or a transparent overlay, set the strength, and press Generate texture.

The tile has no visible seam. The noise is calculated so that the right edge continues at the left and the bottom at the top, even with coarse grain.

## Solid tile or overlay

A solid tile contains your background color with the grain already in it. The CSS sets the same color underneath, so the page looks right while the file is loading.

A transparent overlay contains only the grain: light dots are white, dark dots are black, and each is as opaque as it is strong. Put it over gradients, photos or a background that changes with dark mode. One file then works for every color.

## What the strength means

At 100%, the grain has a standard deviation of 64 on the scale from 0 to 255. The default 16% gives about 10. We measured 10.26 on a 512 × 512 tile over mid-grey, with an average of exactly 128. In practice:

- 3 to 6%: felt more than seen, good for large backgrounds behind text.
- 10 to 20%: clearly visible paper or plaster.
- 40% and more: strong static for posters and covers.

## Size of the tile and of the file

Random noise hardly compresses. The default tile of 512 × 512 pixels is about 350 KB, which is a lot for a background. For the web, 128 or 200 pixels is usually enough, since the eye does not find the repeat in fine grain; a quarter of the pixels means about a quarter of the bytes. Coarse grain or color noise makes repetition easier to spot, so use larger tiles there.

On phones and other high-density screens, one CSS pixel covers two or three device pixels, and the grain looks coarser. Generate the tile at 400 pixels and set background-size to 200px 200px to keep it fine.

## Repeating a result

The Seed selects the random pattern. The same seed with the same settings gives the same pixels every time, which helps when you need the texture again in another color. Change the number for a new pattern.

## Common mistakes

- Text on strong grain is hard to read. Keep the overlay behind the text and the strength low.
- An overlay that lies on top of the page blocks clicks. Add pointer-events: none to it.
- Saving the tile as JPG blurs the grain and destroys the seamless edge. Keep the PNG or convert it to lossless WebP.
- This is plain grain, with every dot independent of the others. Clouds, marble and wood need Perlin or simplex noise.`,
	features: [
		"Seamless tiles from 1 × 1 to 4096 × 4096 pixels",
		"Any background color, or a transparent overlay that works on every color",
		"Strength from 1 to 100% and grain from 1 to 50 px",
		"Grey grain or separate noise in red, green and blue",
		"Seed number for getting exactly the same texture again",
		"PNG file together with the CSS for background-image and background-size",
	],
	howToUse: {
		name: "How to make a noise background",
		steps: [
			{ name: "Set the tile size", text: "Enter Width and Height. 200 × 200 suits most web backgrounds." },
			{ name: "Choose the base", text: "Enter a Background color, or turn on Transparent background (overlay)." },
			{ name: "Set the grain", text: "Start with a Noise strength (%) of 5 to 10 and a Grain size (px) of 1." },
			{ name: "Generate and use it", text: "Press Generate texture, download noise-texture.png and copy the CSS. Adjust the path in url() to where you put the file." },
		],
	},
	faqs: [
		{ question: "Will I see where the tile repeats?", answer: "The edges join without a line. With a very small tile and coarse grain, a striking group of dots can be noticed repeating, so make the tile larger." },
		{ question: "How do I lay the texture over a gradient?", answer: "Generate a transparent tile and list both backgrounds: background-image: url(\"noise-texture.png\"), linear-gradient(...). The first one is on top." },
		{ question: "Can I make the noise with SVG instead?", answer: "Yes, an feTurbulence filter needs only a few hundred bytes, but it is computed by the browser and can slow down scrolling on large areas. A PNG tile costs more download and almost no work." },
		{ question: "Does a noise texture hide gradient banding?", answer: "Yes. A strength of 2 to 4% is usually enough to break up the bands." },
		{ question: "Can I use the texture commercially?", answer: "It is random data made on your device, so there is no stock image licence attached to it." },
	],
	seoDescription: "Generate a seamless grain tile as a PNG with the CSS to repeat it. Use a solid color or a transparent overlay, and a seed to get the same texture again.",
};

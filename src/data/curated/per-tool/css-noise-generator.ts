import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Get a grain texture as a few hundred characters of CSS, with no image file to load. The noise comes from an SVG filter, feTurbulence, written straight into background-image, and the class you copy also holds the background colour.

## Characters against bytes

With the default settings the noise is 407 characters long. The same 200 × 200 pixel tile saved as a PNG was 95,675 bytes, because random dots do not compress. That is the whole argument for this method.

The price is paid later. The browser has to calculate the noise, on the processor and for every pixel. On our test machine one 200px tile took about 5 milliseconds. The same filter over a full 1920 × 1080 area took around 180. For that reason the code draws one small tile and repeats it, and you should not put the filter itself on a large element. Do not animate the seed or the size of the tile either.

## The settings that matter

- Frequency sets how fine the grain is. 0.8 is like film. At 0.02 you get soft clouds
- Detail adds finer layers on top of each other. More than 4 is hard to see and slower
- Strength is the opacity of the noise. 5 to 15% is enough behind text
- Seed picks another random pattern with the same character

Veins uses the other kind of turbulence, with dark lines where the values cross zero. With a low frequency and a large tile it looks like marble.

## No seam

A tile of noise normally shows a line where it repeats. The attribute stitchTiles="stitch" adjusts the frequency a little so that the edges fit. We compared the jump across the edge with the jumps inside the tile at a frequency of 0.05: 9.6 against 2.1 without it, 1.8 against 1.6 with it. At a very low frequency the repeat shows for another reason: only two or three clouds fit into the tile. The tool warns you then, and a larger tile helps.

## Behind the content or over it

In the background is the safe choice. On top of everything puts the noise into an ::after layer over text and pictures too. pointer-events: none lets clicks through to the links below. Blend with what is below decides how the two mix: overlay keeps black and white clean and puts the grain into the middle tones.

Strong grain over small text makes it tiring to read. Look at a paragraph, not only at a headline.`,
	features: [
		"Grain and marble-like veins from one SVG filter",
		"Tiles that join without a line",
		"Grey noise or coloured specks",
		"Noise as a background, or as a layer over the content with a blend mode",
		"The finished tile as a PNG or SVG file, if you prefer a file",
		"The length of the code shown, so you know what it adds to your stylesheet",
	],
	howToUse: {
		name: "How to add CSS noise",
		steps: [
			{ name: "Choose the kind", text: "Set Kind to Grain or Veins, or press Film grain, Paper or Marble." },
			{ name: "Set strength and frequency", text: "Lower Strength until you notice the grain only when you look for it." },
			{ name: "Choose the place", text: "Under Put the noise, take In the background, or On top of everything for a layer over the content." },
			{ name: "Copy", text: "Copy the CSS and give your element the class noise." },
		],
	},
	faqs: [
		{ question: "Is SVG noise bad for performance?", answer: "A small repeated tile is cheap after it is drawn once. A filter over the whole window, or one that is animated, is slow on phones." },
		{ question: "Why is the url so full of % signs?", answer: "Characters such as < and # have a meaning in CSS addresses, so they are written as %3C and %23. Copy the line as it is." },
		{ question: "Does it hide the bands in a gradient?", answer: "Yes. A little grain breaks up the steps. Write your gradient after the noise in background-image, separated by a comma." },
		{ question: "Does the noise look the same in every browser?", answer: "The pattern comes from a fixed formula in the SVG standard, so the same seed gives the same pattern. On phones with sharp screens the grain has the same size but looks softer, because more pixels fall between two random points." },
		{ question: "When should I use a PNG tile?", answer: "When a security policy forbids data: images, in emails, or when very old phones matter. The Download PNG button saves the same tile." },
	],
	seoDescription: "Make a seamless grain or marble texture as about 400 characters of CSS, no image file. Explains why a small tile is fast and a full-page filter is slow.",
};

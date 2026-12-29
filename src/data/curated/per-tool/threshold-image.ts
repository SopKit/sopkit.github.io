import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Thresholding turns a picture into pure black and pure white with nothing in between. Every pixel at least as bright as the cutoff becomes white, and every darker one becomes black. Set the cutoff yourself or let the tool find it, then save the PNG.

It is the step before laser engraving, vinyl cutting, stamps, stencils, thermal label printing and reading text from a scan. Those machines and programs want two tones, not a gray photo.

## Setting the cutoff

Cutoff (0-255) is a brightness. At the default of 128, a gray of 127 turns black and 128 turns white. Move the number to change the balance:

- Lower cutoff: more white, thinner lines, dark details drop out.
- Higher cutoff: more black, thicker lines, paper stains and shadows start to appear.

Colors are first weighed by how bright they look. Pure red counts as 54 and pure green as 182, so at 128 red ink turns black and a green highlighter mark disappears.

## Automatic cutoff

Find the cutoff automatically uses Otsu's method. It tries every possible value and keeps the one that splits the picture into the two most even groups of tones. The value it chose appears under the result, so you can switch it off and fine-tune from there.

On our test portrait it chose 100, which left 40% of the picture black. At 128 it was 52%, and the folds of the suit had merged into dark patches. On black text on white paper it chose 133.

It works best with two clear groups, such as ink on paper or an object on a plain wall. When one side of a page lies in shadow, no single number fits the whole sheet, and part of the text turns into a black area. A document scanner tool, which evens out the light first, is the right choice for that.

## For engraving and cutting

- Turn on Swap black and white for materials that go light where the laser hits, such as slate and black anodized aluminum, or for a stamp. If your laser software already has a negative option, use only one of the two.
- Remove specks by blurring the photo by one or two pixels before you load it.
- Work at the final size. The edges are hard steps without smoothing, so enlarging the result afterwards shows stairs.

A clear background counts as white paper and becomes solid white. The file is a normal PNG that contains two colors. It is not a 1-bit file, which matters only to a few old programs.

## Photos that need grays

A face often looks better as dots than as patches. If your machine can only print black, a halftone keeps the impression of gray by changing the size of black dots.`,
	features: [
		"Cutoff from 0 to 255, matching the brightness scale of image editors",
		"Automatic cutoff with Otsu's method, and the chosen value is shown",
		"Swap switch for stamps, slate and dark materials",
		"Transparent areas are placed on white first",
		"Always PNG, so no gray pixels sneak in through compression",
		"Several scans or photos in one run",
	],
	howToUse: {
		name: "How to turn an image into pure black and white",
		steps: [
			{ name: "Add the image", text: "A sharp scan or a photo with good contrast gives the cleanest result." },
			{ name: "Let the tool guess first", text: "Turn on Find the cutoff automatically and press Apply threshold." },
			{ name: "Fine-tune", text: "Read the cutoff under the result, turn the switch off and enter a slightly lower or higher number." },
			{ name: "Swap if needed", text: "Use Swap black and white when the machine works the other way round, then download the PNG." },
		],
	},
	faqs: [
		{ question: "What is a good threshold value?", answer: "128 is the middle of the scale. The automatic value is a better start, because it comes from the tones in your own picture." },
		{ question: "Why did my colored logo disappear?", answer: "Light colors such as yellow are brighter than the cutoff and turn white. Raise the cutoff: pure yellow has a brightness of 237, so it needs 238 or more." },
		{ question: "Is this the same as grayscale?", answer: "No. Grayscale keeps up to 256 tones. A threshold leaves two." },
		{ question: "Can it make the white part transparent?", answer: "No. Save the PNG here, then remove the white with a background remover." },
		{ question: "How do I clean up a photographed page?", answer: "If the light is even, a threshold is enough. With shadows, use a document scanner tool, which corrects the light before it separates ink and paper." },
		{ question: "Does it change the size of the picture?", answer: "No. Width and height stay the same, pixel for pixel." },
	],
	seoDescription: "Turn an image into pure black and white with your own cutoff from 0 to 255 or an automatic one. Made for engraving, stencils, stamps and scans. Saves PNG.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a phone photo stored sideways (EXIF orientation 6) and a .jfif file;
// the PNG pixels matched what the Pillow library decodes from the same JPG.
export const content: ManualToolContent = {
	whatItIs: `Convert a JPG to PNG when you need a file that will not lose any more quality, or when a program accepts only PNG. The picture looks the same afterwards and the file gets much larger.

It is worth being clear about what this does not do. A PNG made from a JPG is not sharper than the JPG, and its background does not become transparent.

## Six times the size, same picture

A phone photo of 2016 × 2688 pixels, 1.56 MB as JPG, became a PNG of about 10 MB. JPG saves space by leaving out detail that is hard to see. PNG leaves out nothing, so it also stores the grain and the small square blocks that JPG created.

## Good reasons to do it

- You will edit the picture in several sessions. Each new save as JPG costs some quality, while a PNG can be saved any number of times.
- You are going to add text, arrows or a cut-out. Sharp lines stay clean in a PNG and get fuzzy in a JPG.
- A game, a printing service or an upload form asks for PNG.

And a bad one: sending a photo by email or putting it on a website. The JPG you already have is better for both.

## Getting a transparent background

JPG has no transparency, so there is none to recover. The white around a logo is made of real white pixels, and they stay white. To cut out the subject, use the background remover on this site and save its result as PNG. If you can get the original logo as SVG or PNG from whoever made it, that beats every cut-out.

## Sideways photos

Phones often store a photo lying on its side and add a note that says "turn this". Some programs ignore the note. Here the pixels themselves are turned, so the PNG is upright wherever you open it.

The camera data is not copied, which means the PNG has no capture date and no location. Keep the JPG if you need those.`,
	features: [
		"Stores exactly the pixels of the JPG, with no second round of loss",
		"Turns photos upright instead of relying on a rotation note",
		"Accepts .jpg, .jpeg, .jfif and .jpe",
		"Leaves camera data and location out of the PNG",
		"Scales down on request, which offsets part of the larger file",
		"Takes a whole batch and saves it as one ZIP",
	],
	howToUse: {
		name: "How to convert JPG to PNG",
		steps: [
			{ name: "Add JPG files", text: "Drop them on Choose JPG files. Conversion starts by itself." },
			{ name: "Reduce the size if you like", text: "A PNG at 50% has a quarter of the pixels, which brings a photo down to a more practical size." },
			{ name: "Save the PNG", text: "Use Download in the row of the picture, or the ZIP button above the list." },
		],
	},
	faqs: [
		{ question: "Does converting to PNG improve the quality?", answer: "No. It keeps the quality you have. Detail that JPG removed is not in the file any more." },
		{ question: "Why did the file grow from JPG to PNG?", answer: "PNG stores every pixel without loss, and photos contain a lot of small variation. Six times the size of the JPG is normal." },
		{ question: "Will the white background disappear?", answer: "No, white stays white. Removing a background is a separate job for a cut-out tool." },
		{ question: "Is a PNG better for printing?", answer: "Only if you are going to edit the picture first. A good JPG and a PNG made from it print the same." },
		{ question: "Can I turn the PNG back into a JPG later?", answer: "Yes, with one more small loss of quality. If you did not change the picture, use the JPG you started with." },
	],
	seoDescription: "Convert JPG to PNG for editing or for programs that accept only PNG. Photos come out upright and lose nothing more, but expect about six times the size.",
};

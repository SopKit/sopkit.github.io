import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The batch image processor resizes, converts and recompresses a whole set of pictures with one group of settings, then gives you a single ZIP. Mixed formats are fine: put JPG, PNG, WebP and SVG files in the same run, and each one keeps its name.

## What one run does

Every picture goes through the same three steps. It is resized to fit your width, height or percentage, saved in the chosen format, and compressed at the chosen quality. Leave width and height empty and the first step is skipped, which makes this a converter or a compressor.

A test run shows how it behaves with a messy folder. We gave it 20 files: JPG, PNG and WebP photos, a transparent PNG, an SVG drawing and one damaged JPG. With the width set to 800, the summary read "19 of 20 images processed. 6.96 MB in, 2.76 MB out", followed by the name of the damaged file. The ZIP held 19 pictures. A 300 × 200 picture in the set stayed at 300 × 200, because enlarging is off unless you ask for it.

Switching the output to JPEG at quality 60 brought the same set down to 0.38 MB. PNG files gain the most from such a change, because PNG stores photos without loss.

## Settings that need a decision

- Width and height: fill in one and the other follows. Fill in both and the picture fits inside that box without distortion, unless Fit is set to Stretch.
- Output format: Same as original keeps JPG as JPG, PNG as PNG, WebP as WebP and AVIF as AVIF. GIF, BMP and SVG files become PNG, and HEIC photos become JPG.
- Quality: applies to JPG, WebP and AVIF. 85 is the default, and 70 to 80 is usually enough for web pages. PNG ignores it.
- Enlarge images smaller than this size: only turn this on when every file must have the same width. Enlarged pictures look soft.

## File names

Each picture keeps its own name with the ending of the new format. If photo.jpg and photo.png both turn into JPG, the second one becomes photo-2.jpg, so nothing is overwritten.

## Before you delete the originals

- Saving again strips camera data, including the GPS position and the date. That is good for publishing and bad for an archive.
- Transparent areas become white in JPG.
- Animated GIFs lose their movement; only one frame is kept.
- Safari cannot write WebP from a web page, so such files end up in the skipped list there. Pick JPEG or PNG instead.
- The number of files is limited by the memory of your device. On a phone, work through large photos in groups of 20 or so.
- Text in screenshots gets fuzzy edges in JPG. Keep those as PNG or use WebP.`,
	features: [
		"Resize by pixels or percentage, convert and compress in the same run",
		"Different input formats together, including JPG, PNG, WebP, AVIF, GIF, BMP, SVG and HEIC",
		"A damaged file is skipped and named in the summary while the rest are finished",
		"Smaller pictures are left at their size unless you allow enlarging",
		"Original names kept, with a number added when two results would share a name",
		"Total size before and after, and one ZIP with all results",
	],
	howToUse: {
		name: "How to edit many images at once",
		steps: [
			{ name: "Add the pictures", text: "Select or drop all files on the Images box. You can remove single files from the list." },
			{ name: "Set the size", text: "Choose Pixels or Percentage under Resize by. Leave Width and Height empty to keep the size." },
			{ name: "Choose format and quality", text: "Set Output format and Quality (%). Same as original with 85 is a safe start." },
			{ name: "Process images", text: "Press the button and read the Summary for skipped files and the total size." },
			{ name: "Download", text: "Take single files, or press Download All for the ZIP." },
		],
	},
	faqs: [
		{ question: "Is there a limit on the number of images?", answer: "The page sets none. Your device does the work, so the limit is its memory; 20 photos of normal size are no problem on a laptop." },
		{ question: "Will portrait and landscape photos both come out right?", answer: "Yes. With only a width, both get that width and different heights. To limit the longer side instead, enter the same number for width and height." },
		{ question: "Why did some files get bigger?", answer: "Saving a strongly compressed JPG at a higher quality adds size without adding detail, and turning a JPG into PNG does so even more. Lower the quality or keep the original format." },
		{ question: "Can every picture get a different size?", answer: "No, one run uses one group of settings. Do a second run for the other size, or use the percentage option to scale each file relative to itself." },
		{ question: "Does it crop or rotate?", answer: "It does neither, apart from turning photos upright according to their camera data. Cropping and rotating many files have their own tools." },
	],
	seoDescription: "Resize and convert many images in one run in your browser and download them in one ZIP. A damaged file is skipped and named, and the rest are finished.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This optimizer repacks PNG files so that they weigh less while every pixel keeps its exact value. It runs OxiPNG, an open-source program, in the browser.

## Where the bytes come from

A PNG is a compressed list of rows. Before compression each row can be stored in one of five filtered ways, and the color data can use more or fewer bits. Many programs pick one setting and move on. OxiPNG tries several combinations and keeps the smallest.

So the gain depends entirely on the program that wrote the file:

- Transparent logo, 1600 × 1600 pixels: 28.2 KB to 12.9 KB, 54% less.
- Screenshot, 1920 × 1080 pixels: 172.5 KB to 140.1 KB, 19% less.
- Cut-out photo, 800 × 1000 pixels: 1.46 MB to 1.40 MB, 5% less.

We decoded each file before and after and compared them pixel by pixel. There was no difference.

The photo shows the limit of the method. The fine noise of a camera leaves almost nothing to pack. Use WebP or JPG for photos.

## Effort

The number from 1 to 6 sets how long the program searches. Level 2 is its own standard and a good choice here as well. For a 3840 × 2160 screenshot level 2 saved 18.3% in about 11 seconds, while level 6 saved 20.0% and took close to a minute and a half on the same machine. Go higher only for a file that thousands of people will load.

## What stays in the file

- Text notes and the DPI entry are kept. If you want them out, use a metadata remover first.
- Transparency stays exactly as it was, soft shadows included.
- Animated PNGs keep all their frames.
- A file that cannot be improved comes back as it is.

A picture named .png that is really a JPG inside is refused with a message, because there is nothing to optimize without loss.

## Still too large?

Then the picture needs to lose something. The Image Palette Reducer cuts the number of colors, which can halve a screenshot again. The image compressor does the same with one setting for many files.`,
	features: [
		"Pixel values are identical before and after",
		"OxiPNG with six levels of effort",
		"Many files per run and a ZIP for the results",
		"The page stays usable while it works, since the job runs in the background",
		"Damaged files and disguised JPGs are skipped and named",
		"Animated PNGs are supported",
	],
	howToUse: {
		name: "How to make a PNG smaller without loss",
		steps: [
			{ name: "Add PNG files", text: "Only real PNG files are accepted. You can add a whole set." },
			{ name: "Leave Effort at 2", text: "Raise it for a final version when time does not matter." },
			{ name: "Press Optimize PNG", text: "Large screenshots take some seconds. The progress line names the current file." },
			{ name: "Download", text: "Each result shows the size before and after. Several results can be saved as one ZIP." },
		],
	},
	faqs: [
		{ question: "Is it really lossless?", answer: "Yes. Decode both files and you get the same red, green, blue and transparency value for each pixel." },
		{ question: "Why did I save only 3%?", answer: "The file was already packed well, or it is a photo. Neither leaves much to find." },
		{ question: "Can I run a file through twice?", answer: "You can, but a second run at the same level finds next to nothing." },
		{ question: "Does it change the DPI for printing?", answer: "No. The DPI entry stays in the file, and so do the pixel dimensions." },
		{ question: "How is this different from TinyPNG?", answer: "TinyPNG reduces the number of colors, which is a visible change in some pictures. This page only repacks the data, so it saves less and alters nothing." },
	],
	seoDescription: "Shrink PNG files with OxiPNG without changing a pixel. A logo lost 54% and a screenshot 19% in our test. Keeps transparency, DPI and animation frames.",
};

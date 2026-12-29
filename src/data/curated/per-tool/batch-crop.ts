import type { ManualToolContent } from "../../tool-manual-content";

// The example was run with a 1200 x 900 JPG, a 300 x 400 JPG and a 600 x 400 PNG.
export const content: ManualToolContent = {
	whatItIs: `Batch crop cuts a whole folder of photos to one shape, such as 1:1 for a product grid or 4:5 for a feed, without opening them one by one. Each photo keeps as much of itself as the shape allows: only the part that sticks out is removed.

Three photos cropped to 1:1 with the settings the page opens with:

- 1200 × 900 becomes 900 × 900
- 300 × 400 becomes 300 × 300
- 600 × 400 becomes 400 × 400

The results have one shape but three sizes. If they must also be equally large, for a website grid for example, fill in Then resize to this width. With 700 and a custom ratio of 7:5, each of them comes out at 700 × 500. A photo smaller than that is enlarged and will look softer, so choose a width that your smallest photo can supply.

## Which part is lost

For a wide photo and a tall shape the sides go; for a tall photo and a wide shape the top and bottom go. Keep decides from where:

- The center takes the same amount off both sides.
- Top or left keeps the start of the photo. For portraits this is usually the better choice, because heads sit near the top.
- Bottom or right keeps the end.

The setting applies to every photo in the batch. If a few need something else, crop the rest first, then run those again with another setting.

How much disappears depends on the distance between the two shapes. Going from 4:3 to 1:1 removes a quarter of the picture. Going from 4:3 landscape to 9:16 removes 58%, which leaves little of a group photo.

## Formats

By default a JPG stays a JPG, a PNG stays a PNG and a WebP stays a WebP. HEIC photos and other formats are saved as PNG. JPG and WebP are compressed again at the quality you set, 90 at first, and the camera data in the originals is not copied.

The tool does not look for faces or subjects. It measures and cuts, and that makes the result predictable: the same photo and settings always give the same crop.`,
	features: [
		"Crops many photos to one ratio in a single run",
		"Eight common shapes from 9:16 to 16:9, or any ratio you type, such as 7:5",
		"Keeps the center, the top or left, or the bottom or right of every photo",
		"Optional resize to one width, so every result has identical dimensions",
		"Leaves JPG, PNG and WebP files in their own format unless you choose another",
		"Saves the results one by one or together as a ZIP",
	],
	howToUse: {
		name: "How to crop several images at once",
		steps: [
			{ name: "Add the photos", text: "Drop them on the upload area together. The list underneath shows each name with a cross to take it out again." },
			{ name: "Choose the shape", text: "Pick one under Crop to. For anything not on the list, pick Custom ratio and fill in the next box." },
			{ name: "Decide what to keep", text: "Set Keep, and enter a width in Then resize to this width if all files must be the same size." },
			{ name: "Run and save", text: "Press Crop all, look through the results, then download single files or the ZIP." },
		],
	},
	faqs: [
		{ question: "How do I crop multiple photos to the same size?", answer: "Choose a ratio and enter a width under Then resize to this width. Every file then comes out with the same width and height." },
		{ question: "Will cropping reduce the quality?", answer: "The kept pixels are not resized unless you ask for it. JPG and WebP files are compressed once more, at quality 90 by default; PNG files are not." },
		{ question: "What is the difference between 4:5 and 3:4?", answer: "Both are portrait shapes. At 1080 pixels wide, 4:5 is 1350 pixels high and 3:4 is 1440." },
		{ question: "Can I crop to exact pixels, like 800 × 600?", answer: "Yes. Type 800:600 as the custom ratio and 800 as the width." },
		{ question: "Why did a photo come out unchanged?", answer: "It already had the shape you chose, so there was nothing to cut." },
		{ question: "Can I set a different crop for each photo?", answer: "Not here. This tool applies one rule to the whole batch; use the single image cropper for photos that need judgment." },
	],
	seoDescription: "Crop many photos to 1:1, 4:5, 9:16, 16:9 or your own ratio in one go. Keep the center or an edge, set one width, and save them as a ZIP.",
};

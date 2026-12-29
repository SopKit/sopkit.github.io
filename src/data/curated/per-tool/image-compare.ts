import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a picture and a copy in which a block of 20 × 10 pixels was changed, and with a JPG copy of a PNG.
export const content: ManualToolContent = {
	whatItIs: `Compare two images and see what changed between them. You can drag a dividing line across the pair, look at them next to each other, or let the page mark every pixel that differs and count them.

## Three views for three questions

Slider lays the second picture over the first, with a line between them. It suits before-and-after pairs: a retouched portrait, a renovated room, a compressed copy next to its original. The line moves with the mouse, a finger or the arrow keys.

Difference subtracts one picture from the other. Black means no change; the brighter a spot, the bigger the change. This is the view for two screenshots that look the same.

Side by side puts both on one canvas at their own sizes.

## An example with a small change

We took a picture of 640 × 480 pixels and changed one small block in a copy. By eye the pair is hard to tell apart. The Difference view reported 200 of 307,200 pixels (0.07%), a largest difference of 143 out of 255, and the place: an area of 20 × 10 px, 300 from the left and 200 from the top. That is exactly the block we had changed.

## When one of the files is a JPG

JPG compression touches almost every pixel by a hair. The same picture saved as PNG and as JPG differed in 76.34% of its pixels, although nobody would see it. With Ignore differences up to set to 20, the figure fell to 1.11%, and what remained were the hard edges, where compression leaves its marks. Start at 0, and raise the value until the noise is gone.

Brighten the difference picture only affects what you see. The numbers do not change with it.

## Pictures of different size

For the slider and the difference, the second picture is stretched to the size of the first, and a note tells you so. The stretching itself creates differences, so a pixel count from such a pair says little. If one file is a crop of the other, line them up in an editor first.

The page compares pixels, not content. A copy shifted by a single pixel can light up along every edge, and it cannot tell you which picture is the edited one. Each picture may have up to 40 megapixels.`,
	features: [
		"Slider with a dividing line for mouse, touch and keyboard",
		"Difference view with the number and share of changed pixels",
		"Reports where the change is and how strong the largest one is",
		"Tolerance setting that hides the noise of JPG compression",
		"Side by side view, and a button that swaps the two pictures",
		"Saves the current view as a PNG",
	],
	howToUse: {
		name: "How to compare two images",
		steps: [
			{ name: "Choose both pictures", text: "Drop the original on First picture and the changed one on Second picture. You can also select both files at once." },
			{ name: "Drag the line", text: "In the Slider view, move the round handle or the Dividing line control." },
			{ name: "Find small changes", text: "Open Difference and read Pixels that differ and Where. For JPG files raise Ignore differences up to." },
			{ name: "Keep the result", text: "Save this view as PNG stores what you see, for a report or a bug ticket." },
		],
	},
	faqs: [
		{ question: "How can I check if two images are identical?", answer: "Open the Difference view with the tolerance at 0. If nothing differs, the page says that the pictures are identical, pixel for pixel." },
		{ question: "Can two files differ although the pictures are identical?", answer: "Yes. Metadata, compression level or format can differ while every pixel is the same. To compare the files themselves, use a checksum." },
		{ question: "Which screenshots work best?", answer: "Take both at the same window size and zoom, and save them as PNG. Otherwise text is drawn a little differently and the whole page lights up." },
		{ question: "Can I compare a JPG with a PNG or a HEIC?", answer: "Yes, the formats may be mixed. Both are decoded to plain pixels first." },
		{ question: "Does it find similar photos?", answer: "No. It compares two pictures you choose, point by point, and does not recognize the subject." },
	],
	seoDescription: "Compare two images with a slider, side by side or as a difference map. Counts changed pixels and shows where they are, with a setting for JPG noise.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Results measured with photo-1200x900.jpg and a 300 x 500 px PNG.
export const content: ManualToolContent = {
	whatItIs: `Combine images into one, in a row or in a column. Pictures of different sizes are brought to the same height or width first, so the edges line up without cropping or stretching.

## What happens to different sizes

Joining a 1200 × 900 photo with a small 300 × 500 picture gives three very different results, depending on Different sizes:

- Shrink to the smallest makes both 500 high. The result is 967 × 500 and nothing is blurred, but the large photo loses detail.
- Enlarge to the largest makes both 900 high. With a gap of 20 the result is 1760 × 900, and the small picture looks soft because it was blown up.
- Leave as they are keeps every pixel. On top of each other with the same gap, the two came to 1200 × 1420, and the narrow one sits in the middle with the background color on both sides.

Shrinking is the starting choice and is right for sharing. Pick enlarging when the large photo matters most, and the last option for screenshots, where scaling makes text fuzzy.

## Common uses

Before and after pictures work best side by side, with the older one on the left. Take both from the same spot, or crop them alike before you join them.

The two sides of an ID card or the pages of a receipt go on top of each other, so they can be sent as one file. Check the upload limit of the form first, since a tall picture made of several photos can be several megabytes.

Chat screenshots join into one long picture the same way. Crop the status bar and the repeated messages off each one so the conversation reads through.

## Order and format

The pictures appear in the order of the list. The arrows next to each file move it, and Sort by name puts numbered files in order. If every file is a JPG, the result is a JPG; a mix of types gives a PNG, which can be large for photos, so set Save as to JPEG in that case.`,
	features: [
		"Two or more pictures in a row or a column",
		"Matches heights or widths without distortion",
		"Gap between the pictures in any width and color",
		"Reordering with arrows or by file name",
		"Keeps JPG output when all sources are JPG",
	],
	howToUse: {
		name: "How to join pictures",
		steps: [
			{ name: "Add the pictures", text: "Drop at least two files and put them in order with the arrows." },
			{ name: "Pick the direction", text: "Set Place them to Side by side or On top of each other." },
			{ name: "Decide about sizes", text: "Choose what happens under Different sizes, and enter a Gap if you want a line between the pictures." },
			{ name: "Join them", text: "Press Join pictures and check the size under the preview before you download." },
		],
	},
	faqs: [
		{ question: "How do I put two photos next to each other?", answer: "Add both and press Join pictures. Side by side is already selected." },
		{ question: "How many pictures can I join?", answer: "The number is open, but the finished picture can have up to 16,384 pixels per side and 64 million in total. Four upright 12-megapixel phone photos in a column come close to that, so make larger sets smaller first." },
		{ question: "Can I make a grid of four?", answer: "Join two pictures side by side, do the same with the other two, then place both results on top of each other." },
		{ question: "Why is there empty space next to one picture?", answer: "Leave as they are is selected and the pictures differ in size. Choose shrink or enlarge to close the gap." },
		{ question: "Can I combine images into a PDF instead?", answer: "Yes, in Image to PDF, where every picture gets its own page." },
	],
	seoDescription: "Join two or more pictures side by side or in a column. Sizes are matched without stretching, with an optional gap in any color.",
};

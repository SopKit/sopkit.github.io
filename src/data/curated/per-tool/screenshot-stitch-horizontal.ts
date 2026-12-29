import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Put two or more pictures next to each other in one image, for a before and after, a product from two angles or two versions of a design. They are joined left to right in the order of the file list.

Pictures rarely have the same height, and that is what the first setting is for.

## When heights differ

Take a landscape photo of 1600 × 1200 and a portrait of 1200 × 1600, with a 20 px gap.

- Enlarge to the tallest makes both 1600 high. The landscape photo grows to 2133 wide, and the result is 3353 × 1600.
- Shrink to the shortest makes both 1200 high. The portrait shrinks to 900 wide, and the result is 2520 × 1200.
- Keep sizes, line up the tops leaves both as they are. The empty area under the shorter one gets the color you set.
- Keep sizes, center does the same with the empty area split above and below.

Enlarging adds no detail, so a small picture beside a large one will look soft. Shrinking keeps everything sharp but throws pixels away. For two photos from the same camera it makes little difference.

## A fair before and after

Matching heights does not line up what is in the pictures. Crop both to the same framing first, with the face or the wall at the same size and position. Otherwise the comparison shows a change in distance, not in the subject.

Write the labels before joining, or add them afterwards with the text tool on this site. This page adds none.

## Space and file type

The gap can be white, any other color, or transparent. JPEG cannot store transparency, so with that file type the gap is filled with the color shown. PNG suits screenshots and drawings, JPEG photos.

## Size of the result

Widths add up quickly: five phone photos of 4000 px would be 20,000 px wide, more than the 16,384 px a browser can save. The tool tells you when that happens. Setting Height of the result to 1200 or so is usually the better answer, because hardly any screen shows more.

For a grid with several rows, the contact sheet maker fits better.`,
	features: [
		"Joins any number of pictures left to right, in the order you set",
		"Matches heights by enlarging, by shrinking, or not at all",
		"Gap of 0 to 500 px in any color or transparent",
		"Fixed output height for a smaller file",
		"Never crops: every picture is shown in full",
		"Reads JPG, PNG, WebP, HEIC and TIFF, and saves PNG, JPEG or WebP",
	],
	howToUse: {
		name: "How to put photos side by side",
		steps: [
			{ name: "Choose the pictures", text: "Add two or more files. The first in the list goes on the left." },
			{ name: "Decide about the heights", text: "Pick one of the four choices under When heights differ." },
			{ name: "Set the gap", text: "Enter Space between them (px), and a color or Transparent." },
			{ name: "Make the picture", text: "Press Join pictures, then Download." },
		],
	},
	faqs: [
		{ question: "How do I swap left and right?", answer: "Change the order in the file list with the arrow buttons, then press Join pictures again." },
		{ question: "Can I join them top to bottom?", answer: "Use the page for stitching screenshots into one long image, with Keep every picture whole selected." },
		{ question: "Is there a limit on the number of pictures?", answer: "Only the size of the result counts: 16,384 px on a side and 64 million pixels in total." },
		{ question: "Will it fit an Instagram post?", answer: "Two portrait photos side by side usually do. Three or more make a strip that is wider than the 1.91:1 Instagram allows, and it gets cropped." },
		{ question: "Why does one of my photos look soft?", answer: "It was the shorter one and has been enlarged. Choose Shrink to the shortest to avoid that." },
	],
	seoDescription: "Put two or more photos side by side in one image. Match the heights or keep the sizes, set a gap in any color, and save as PNG, JPEG or WebP.",
};

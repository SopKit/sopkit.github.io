import type { ManualToolContent } from "../../tool-manual-content";

// The sizes come from turning a 900 x 1200 px phone photo in the tool.
export const content: ManualToolContent = {
	whatItIs: `Rotate an image by 90 or 180 degrees with one or two clicks, or straighten a slightly tilted photo with a slider that moves in steps of half a degree. The result is saved at full size in the format you started with.

## Quarter turns

Turn left and Turn right swap width and height and move every pixel to its new place. Nothing is blurred or cut: a 900 × 1200 photo becomes 1200 × 900. Click twice for upside down. Saved as PNG, the turned picture is an exact copy of the original pixels.

## Straightening a horizon

Any angle between quarter turns leaves four empty triangles, because a tilted rectangle no longer fits its frame. You decide what happens to them under Empty corners:

- Cut them off crops to the largest rectangle without gaps.
- Leave them empty keeps the whole photo on a larger canvas. The corners are transparent in PNG and WebP, and white in JPEG.
- Fill with a color does the same with a color of your choice.

Cutting costs more than most people expect. Turning that 900 × 1200 photo by 5 degrees leaves 804 × 1134, about 84% of the area. A tilt of 1 or 2 degrees costs far less, so correct only what you can see, and keep heads and feet away from the edge when you take the picture.

Straightening also has to calculate new pixels between the old ones, which softens fine detail a little. Do it once, from the original file, instead of adding one small turn after another.

## Photos that lie on their side in some programs

Many phones store a photo sideways and add a note that says which way is up. Programs that read the note show it upright; others do not. This page reads the note when it opens the file and writes the picture out already turned, so the saved copy is upright everywhere. If your photo looks right here but wrong elsewhere, download it without changing anything.

The note itself, along with the rest of the camera data such as date and location, is not carried over to the new file.`,
	features: [
		"Turns by 90 degrees to either side at full resolution",
		"Straightens from -45 to 45 degrees in half-degree steps",
		"Crops the empty corners, leaves them transparent or fills them with a color",
		"Repairs photos that show up sideways because a program ignores the camera's rotation note",
		"Mirrors left to right or top to bottom on the same page",
		"Shows the size of the saved picture before you download it",
	],
	howToUse: {
		name: "How to rotate a photo",
		steps: [
			{ name: "Add the photo", text: "Drop the file or click to choose it. It appears the way your phone would show it." },
			{ name: "Turn it", text: "Press Turn left or Turn right until it stands upright." },
			{ name: "Level it", text: "Move Straighten until the horizon or a door frame is level, then choose what to do with the Empty corners." },
			{ name: "Download", text: "Press Download photo. Undo all takes you back to the start if you want to try again." },
		],
	},
	faqs: [
		{ question: "Does rotating a JPG reduce its quality?", answer: "A little, since the file is compressed again when it is saved. In a test at the default 92% the average change was less than 1 step out of 255 per color value. Save as PNG to avoid it." },
		{ question: "How do I rotate a picture 180 degrees?", answer: "Press Turn right twice. Flipping top to bottom is something else: it also mirrors the picture, so text would read backwards." },
		{ question: "Why did the photo get smaller after straightening?", answer: "The empty corners were cut off. Choose Leave them empty or Fill with a color to keep the whole photo." },
		{ question: "Can I rotate several photos at once?", answer: "Here it is one at a time. Batch Rotate turns a whole selection, or only the ones that lie on their side." },
		{ question: "Can I type an exact angle?", answer: "The slider reaches half degrees. Click it and use the left and right arrow keys to move one step at a time." },
	],
	seoDescription: "Rotate a photo 90 or 180 degrees, or straighten it in half-degree steps. Crop or fill the empty corners and save at full size in the same format.",
};

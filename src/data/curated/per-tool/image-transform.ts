import type { ManualToolContent } from "../../tool-manual-content";

// Example sizes: scene.jpg 1600 x 1200 px and logo.png 400 x 200 px, run together.
export const content: ManualToolContent = {
	whatItIs: `Cut the same area out of many images at once, and turn, flip or frame them in the same run. Type how many pixels go from the left and the top, or how large the piece should be, and every file gets the same cut.

That is the job for a row of screenshots with a toolbar in the same place, scans with a dark strip along one side, or frames taken from a video. With 500 under Cut from the left, a picture of 1600 × 1200 came out at 1100 × 1200. A logo only 400 pixels wide was in the same run, and it was skipped with a note that the crop would start outside it. Everything else in the run is saved as usual.

Two sister pages do one thing each and do it with more choices. Batch Crop Images brings files of mixed sizes to one shape. Batch Rotate can turn only the pictures that lie on their side.

## In which order things happen

- First the crop, by position, by shape, or both.
- Then the flips and the turn.
- Last the frame, drawn around the finished picture.

Two files of different size show how it works out. With the shape 1:1, a turn of 90 degrees and a frame of 20 pixels, a photo of 1600 × 1200 came out at 1240 × 1240 and a logo of 400 × 200 at 240 × 240. Each was cut to its own largest square first, then turned, and got 20 pixels on every side.

Because a frame is counted in pixels, it looks thick on small pictures and thin on large ones. Bring the files to one size beforehand if the edges have to match.

## Shape or exact numbers

The four number fields cut the same rectangle out of each picture. Crop width and Crop height at 0 mean "up to the edge", so 80 under Cut from the top with everything else at 0 removes a strip of 80 pixels and nothing more. To find the numbers, open one of the pictures in the Image Cropper, set the frame by hand and read the four values.

Crop to shape takes the largest area with the chosen proportions from the middle of what is left.

## Fewer saves, less loss

Each time a JPG is saved it is compressed again. Running a crop, a turn and a frame in three programs means three rounds of that; here it is one.

Turns other than 90, 180 and 270 degrees leave empty corners. They take the Frame color when there is a frame or the file is a JPEG, and stay transparent in a PNG or WebP without one.`,
	features: [
		"The same pixel area cut from every file",
		"A shape such as 1:1 or 4:5, taken from the middle",
		"Turns by any angle, clockwise or, with a minus sign, to the left",
		"Left-right and top-bottom flips",
		"A frame of up to 500 pixels in any color",
		"Skips a file it cannot process, says why, and finishes the rest",
	],
	howToUse: {
		name: "How to crop the same area from many images",
		steps: [
			{ name: "Add the pictures", text: "Drop all of them at once. They do not need to have the same size or type." },
			{ name: "Set the crop", text: "Fill in Cut from the left, Cut from the top and the crop size, or pick a ratio under Crop to shape." },
			{ name: "Set turn, flip and frame", text: "Enter the degrees under Turn clockwise, switch on a flip, and give Frame width a number if you want an edge." },
			{ name: "Run it", text: "Press Change all photos and check the previews." },
			{ name: "Save", text: "Download single pictures, or all of them in one zip file. Their names end in -changed." },
		],
	},
	faqs: [
		{ question: "How do I remove the top bar from a set of screenshots?", answer: "Enter the height of the bar in pixels under Cut from the top and leave the other fields at 0. A phone screenshot often needs between 80 and 150." },
		{ question: "Can each photo get a different angle?", answer: "No, one setting applies to all. Split the set into groups, or handle the odd ones in the Image Rotator." },
		{ question: "How many pictures can I add?", answer: "There is no set limit. Every result stays in the memory of your browser until you leave the page, so work in groups of a few dozen for large camera photos." },
		{ question: "Why does it say there is nothing to change?", answer: "All settings are at their starting values. Choose at least one shape, turn, flip or frame." },
		{ question: "Does it resize the images?", answer: "Only by cutting or framing. The pixels are never scaled; Batch Image Processor does that." },
	],
	seoDescription: "Cut the same pixel area from many images at once, and rotate, flip or frame them in the same run. Files too small for the cut are skipped and named.",
};

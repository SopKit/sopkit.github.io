import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add a stack of pictures, choose 90° right, 90° left or 180°, and all of them are turned in one go. You can also mirror them, tilt them by any angle, or turn only the ones that lie on their side.

## Fixing a mixed folder

Scanners and older cameras like to leave some pages lying down. Turning the whole folder would only move the problem to the other files. For this there is "Turn which pictures":

- Only wide pictures turns the files that are wider than tall.
- Only tall pictures does the opposite.

In our test with an upright flower photo and a wide portrait, "Only wide pictures" turned the portrait from 4032 × 3024 to 3024 × 4032 pixels. The flower came back as the same file, byte for byte, marked "not turned".

It cannot know which way is up. If a wide page comes out upside down, run that file again with 180°.

## Photos that look right on the phone and wrong elsewhere

A phone often saves the picture as the sensor sees it and adds a note, the EXIF orientation, that says how to turn it. Not every program reads that note. This page applies it first and then your turn, and writes the pixels in their final position. A file from here looks the same everywhere.

## What happens to the quality

- PNG: a turn by 90° or 180° moves pixels and changes none. We checked this value by value.
- JPG and WebP: the picture is saved once more, at quality 92 unless you change it. One round is not visible. Avoid turning the same file ten times.
- Weight: a flower photo of 1,324,525 bytes became 1,378,579. A logo of 28.2 KB went down to 15.6 KB, since PNG files are also packed tighter.

## Other angles

Choose "Another angle" and type degrees, such as 1.5 for a crooked scan. Positive numbers turn clockwise. The canvas grows so that no corner is lost: a 1600 × 1600 logo at 5° needs 1733 × 1733 pixels. The new corners are transparent in PNG and WebP and take the corner color in JPG.`,
	features: [
		"Quarter turns, half turns or any angle from -360 to 360 degrees",
		"Rule for wide or tall pictures only",
		"Mirror left and right, top and bottom, with or without a turn",
		"Each file keeps its format, or all become JPEG, PNG or WebP",
		"Damaged files are skipped and named, and the rest are finished",
		"One ZIP, with a number added when two names clash",
	],
	howToUse: {
		name: "How to rotate many images at once",
		steps: [
			{ name: "Add the pictures", text: "Drop them on the Images box, or press Choose a folder." },
			{ name: "Choose Turn", text: "90° right is clockwise. For a tilt, take Another angle and enter the degrees." },
			{ name: "Limit it if needed", text: "Set Turn which pictures to Only wide pictures when part of the folder is already upright." },
			{ name: "Press Rotate all", text: "The Summary shows how many files were done and which were skipped." },
			{ name: "Download All", text: "Save the ZIP, or single files below." },
		],
	},
	faqs: [
		{ question: "Can each picture get its own angle?", answer: "Not in one run. Do one run for the files that need 90° right and another for 90° left." },
		{ question: "Is a JPG rotated without loss?", answer: "No, it is saved again at the quality you set. Take PNG under Save as if you need exact pixels, at the price of a much larger file." },
		{ question: "Which direction is Mirror left and right?", answer: "Like a look in the mirror: text becomes unreadable. It is the fix for selfies that were saved the wrong way round." },
		{ question: "Does it keep the date of the photo?", answer: "No. Turned files lose their camera data, including date and place. Files that were not turned keep it." },
		{ question: "Can it rotate PDF pages?", answer: "No, only pictures. There is a separate tool for PDF pages." },
	],
	seoDescription: "Rotate many photos at once by 90°, 180° or any angle, or mirror them. A rule turns only wide or only tall pictures. PNG pixels stay exact. ZIP download.",
};

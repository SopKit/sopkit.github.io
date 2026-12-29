import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add one or several pictures and each comes back as a JPG of 20 KB or less, with its shape unchanged. The page finds the largest pixel size that still looks clean at 20 KB, so you do not have to guess with a quality slider.

Everything happens on your device, and you can change 20 to any other number.

## What 20 KB looks like

Twenty kilobytes is very little: about one hundredth of a phone photo. How many pixels survive depends on how much is going on in the picture. Three of our test files, each finished at 19.3 KB:

- An iPhone photo of a flower among leaves, 814 KB as HEIC: 271 × 350 pixels.
- A signature on shaded paper, 232 KB: 1362 × 908 pixels.
- A drawn portrait in front of a plain wall, 2.4 MB: 925 × 1234 pixels.

Real portraits land between the first and the last. A plain wall behind the person therefore buys sharpness in the face.

## Why the pixels change

A JPEG spends its bytes on detail. Squeeze twelve megapixels into 20 KB and every part of the picture turns into flat squares. With fewer pixels each one gets a fair share, and at normal viewing size the result looks better, not worse. The list shows the old and new size, so you see exactly what was given up.

A picture that is already a JPEG under the limit is handed back untouched. Saving it again would only cost quality.

## If a form also wants exact pixels

Switch on "Exact pixel size" and type width and height. The edges are then cropped evenly to the new shape. For a face that is not in the middle, use one of the exam photo pages instead, where you can move the picture.

Forms with a range, such as 10 KB to 20 KB, need the Minimum box too. A very plain picture can come out at 6 KB, and the file is then filled up with invisible data to reach the lower number.

## Good to know

- 20 KB means 20,000 bytes here. Some sites count 20,480, so a file from this page passes on both.
- Transparent parts of a PNG become white, because JPG has no transparency.
- Location and camera data stored in the photo are dropped when it is compressed.
- For text, such as a screenshot of a table, JPG at 20 KB gets blurry. Send a PDF or crop to the lines that matter.`,
	features: [
		"Works through a whole batch, one file after another",
		"Chooses the pixel size for you and shows it",
		"Leaves files alone that already fit",
		"Optional minimum KB and exact width and height",
		"ZIP download for several pictures",
		"Reads HEIC pictures from iPhones",
	],
	howToUse: {
		name: "How to compress an image to 20 KB",
		steps: [
			{ name: "Add your pictures", text: "Drop them on the box or paste one from the clipboard. Compression starts by itself." },
			{ name: "Check the list", text: "Each row shows old KB, new KB, pixels and JPEG quality." },
			{ name: "Adjust if the form is stricter", text: "Type a minimum, or switch on Exact pixel size." },
			{ name: "Download", text: "Save one file, or take all of them as a ZIP." },
		],
	},
	faqs: [
		{ question: "Can every photo be brought to 20 KB?", answer: "Yes, if the pixels may shrink. With a fixed large size it can be impossible, and the list then says so." },
		{ question: "Can I make a file larger, for example from 8 KB to 20 KB?", answer: "Yes. Enter the wanted size as the minimum. The picture is saved at best quality, and empty data fills the rest." },
		{ question: "Why is my picture blurry at 20 KB?", answer: "It holds much detail for so few bytes. Crop away what is not needed and try again." },
		{ question: "Does it keep PNG?", answer: "No, the result is always JPG, the format nearly all forms with a 20 KB limit expect." },
		{ question: "How do I get 10 KB or 30 KB instead?", answer: "Type the number in the Maximum box. All pictures in the list are done again." },
	],
	seoDescription: "Compress one or many images to 20 KB or less. The page picks the sharpest pixel size, keeps the shape, and fills up to a minimum if a form has one.",
};

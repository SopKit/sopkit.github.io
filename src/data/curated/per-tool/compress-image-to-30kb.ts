import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Drop in a picture and you get a JPG that weighs no more than 30 KB. Thirty kilobytes is enough for a sharp passport photo, as long as the photo is a few hundred pixels wide and not the full twelve megapixels of a phone.

## The PAN card photo

The best known 30 KB rule in India is the PAN application at UTIITSL. Its scanning page asks for a color JPEG of 213 × 213 pixels at 300 DPI, below 30 KB. You can make that file here: switch on "Exact pixel size", type 213 twice, and download.

We tried it with four pictures. A drawn portrait came out at 14.2 KB with JPEG quality 99. The most detailed one, an iPhone photo of a crowded kitchen, needed 28.7 KB at quality 95. So at this size the limit hardly costs anything, and there is no reason to accept a blurred PAN photo.

If your face is not in the middle of the picture, crop it to a square first. The page trims equal strips from both sides.

## Without a fixed size

Leave the switch off and the page searches for the largest picture that still looks clean:

- Kitchen photo, 3024 × 4032 pixels: 304 × 405 pixels remain.
- Portrait with a plain wall, 3000 × 4000 pixels: 1191 × 1589 remain.
- Signature on gray paper, 1800 × 1200 pixels: 1551 × 1034 remain.
- A4 certificate scanned at 200 DPI: 310 × 438 remain, too few to read the text with ease.

The gap between the first two shows how much the background matters. The busy picture ends with a quarter of the width of the calm one, so stand in front of a plain wall when you can.

## When 30 KB is the wrong target

Railway recruitment uses 30 KB as the minimum of the signature, not the maximum: the notice CEN 09/2025 asks for 30 to 49 KB. A file from this page would be too light there. Put 30 under "Minimum (KB)" and 49 under "Maximum (KB)" for that form.

A logo saved as PNG may already weigh less than 30 KB. Turning it into JPG makes it blurrier and sometimes heavier, so the row points out when your own file would have passed.`,
	features: [
		"Stays at or below 30,000 bytes for every picture we tried, from a 3 KB thumbnail to a 5.5 MB PNG",
		"Exact 213 × 213 pixels for the PAN photo, or any other size",
		"A lower limit can be set for forms with a range",
		"Several pictures in one go, saved singly or as a ZIP",
		"The row says when pixels were given up and how many are left",
	],
	howToUse: {
		name: "How to compress a photo to 30 KB",
		steps: [
			{ name: "Choose the photo", text: "Use the original from your camera, not a copy that went through a chat app." },
			{ name: "Decide about the size", text: "For a PAN photo, turn on Exact pixel size and enter 213 for both sides. Otherwise leave it off." },
			{ name: "Compare the numbers", text: "The row lists the old and new weight, the pixels and the quality." },
			{ name: "Save the JPG", text: "Press Download next to the picture you want." },
		],
	},
	faqs: [
		{ question: "Does UTIITSL want exactly 30 KB?", answer: "No, anything below 30 KB is fine. 213 × 213 pixels and JPEG are the parts that must match." },
		{ question: "Is this also right for the PAN signature?", answer: "UTIITSL asks for a black and white signature at 600 DPI below 60 KB. The PAN card page of this site has those values ready." },
		{ question: "How large can the photo I add be?", answer: "We ran 12-megapixel photos without trouble. Very large scans depend on the memory of your phone or computer." },
		{ question: "Does the file keep the date and place of the photo?", answer: "No. Only the picture itself is saved, so GPS position, camera model and date are gone." },
		{ question: "What if the result is far below 30 KB?", answer: "Then the picture already has its best quality, and more bytes would add nothing you can see." },
	],
	seoDescription: "Compress a photo to 30 KB or less as JPG. Set 213 × 213 pixels for the PAN card photo at UTIITSL, or let the page find the sharpest size that fits.",
};

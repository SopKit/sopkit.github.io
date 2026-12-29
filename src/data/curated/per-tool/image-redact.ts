import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a phone JPEG that held GPS data and an embedded preview picture: the saved files had
// neither, and the covered area read as one color in PNG. On pixelated text see
// https://bishopfox.com/blog/unredacter-tool-never-pixelation and https://github.com/beurtschipper/depix.
// On stale previews see https://nvd.nist.gov/vuln/detail/CVE-2005-0406.
export const content: ManualToolContent = {
	whatItIs: `Hide faces, names, addresses and numbers in a picture before you share it. Drag a box over each spot, choose a solid color, squares or a blur, and download a copy in which those pixels have been replaced.

## Solid color for text, always

Security researchers have published programs that work out pixelated text. They try letters in the same font until the squares match, and a blur leaves the same kind of trace. A solid box leaves nothing to work with, because every pixel under it has one and the same color. Use it for passwords, account and card numbers, signatures, license plates and anything that could hurt someone.

Pixelate and Blur are fine for faces in the background, where the aim is politeness and not secrecy. The page starts with coarse squares, 46 pixels on a photo 900 pixels wide. If you can still tell who it is, raise the number.

Two habits make a box safer. Draw it wider than the word, since the length of a black bar is a hint in itself. And look for the same information elsewhere in the picture: a name in the browser tab, a reflection, a barcode or a QR code.

## What is in the downloaded file

Some editors draw a box as an object on top of the photo, and it can be moved aside again. Others leave the camera's small preview picture inside the file, unedited. Both have exposed things people thought were gone.

Here the picture is flattened and written as a new file. It was tested with a phone photo that carried its GPS position and an embedded preview: the download had neither, and in a PNG the covered area consisted of one single color. In a JPG a few black pixels at the rim of a box turn very dark gray, which is an effect of the compression and not a remainder of the photo.

The original on your device is not changed. Make sure that you send the copy, which has -redacted or -pixelated in its name.

## For PDF files

A scan saved as a picture can be covered here. A PDF with real text is different: a box drawn on top leaves the words selectable underneath. Redact PDF is the page for those.`,
	features: [
		"Any number of areas, drawn with a mouse or finger",
		"Solid color, squares or blur for the covered parts",
		"Replaces the pixels, with nothing left to move aside",
		"Saves without GPS position, camera data or embedded preview",
		"Works fully by keyboard: add an area, move it with the arrows, resize it with Shift",
		"Keeps the size and file type of the picture",
	],
	howToUse: {
		name: "How to blur or black out part of a photo",
		steps: [
			{ name: "Open the picture", text: "Drop a photo or paste a screenshot." },
			{ name: "Cover each spot", text: "Drag across it. Move the box by its middle and resize it by the white squares. Add an area puts one in the middle for you." },
			{ name: "Choose the cover", text: "Leave Cover with on Solid color for text. Pixelate and Blur have a slider for how coarse they are." },
			{ name: "Check and save", text: "Look over the whole picture once more, then press Download picture and open the file before you send it." },
		],
	},
	faqs: [
		{ question: "Can someone remove the black box from the saved picture?", answer: "No. The pixels below it no longer exist in the file, so there is nothing to uncover." },
		{ question: "Is blurring enough to hide a phone number?", answer: "No. Digits are the easiest thing to guess from a blur because there are only ten of them. Use Solid color." },
		{ question: "Does it find faces by itself?", answer: "No, you mark them yourself, so look for people in the background and in mirrors too." },
		{ question: "Is the picture uploaded?", answer: "No. It is opened and saved by your own browser." },
		{ question: "Can I undo a box after downloading?", answer: "Not in the downloaded copy. Open your original again if you covered the wrong spot." },
		{ question: "How do I cover something round?", answer: "Boxes are rectangles. Use two or three small ones, or one that is a little larger than needed." },
	],
	seoDescription: "Black out, pixelate or blur faces, names and numbers in a photo. The pixels are replaced, and location data and hidden previews are left out.",
};

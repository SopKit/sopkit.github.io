import type { ManualToolContent } from "../../tool-manual-content";

// Chunk facts follow the W3C PNG specification, third edition: https://www.w3.org/TR/png-3/
export const content: ManualToolContent = {
	whatItIs: `A PNG file is a row of labeled blocks called chunks. This inspector lists every chunk in the order it is stored, with its position, its length and its checksum, and turns the common ones into plain words.

## Reading the list

Here is the start of the result for one of our test files:

- IHDR at byte 8, 13 data bytes, CRC 35d1dce4 ok. Header: 640 × 480 px, 8-bit RGBA, not interlaced
- iCCP at byte 33, 366 data bytes. Color profile "icc"
- eXIf at byte 411, 3,177 data bytes. EXIF data: may hold camera, date and GPS position

Further down it showed an author name in a tEXt chunk, a compressed comment in zTXt, an XMP packet with a position in iTXt, the date of the last change in tIME, 72 DPI in pHYs, and a warning about bytes stored after the end of the picture. None of this is visible when you look at the image.

## What the names tell you

The case of the letters has a meaning. A capital first letter, as in IDAT, marks a chunk that a program must understand to show the picture. A small one, as in tEXt, marks an extra that may be skipped. A small last letter means that an editor may copy the chunk even if it does not know it and has changed the picture.

Each chunk is built the same way: four bytes for the length, four for the name, then the data, then four for the checksum. A chunk with 13 data bytes therefore takes 25 bytes in the file, and that is why the chunk after IHDR starts at byte 33.

## What people look for

- Text left by an editor or an image generator. Some AI tools store the prompt in a tEXt or iTXt chunk, and it appears here in full.
- Reasons for a large file: profiles, previews and XMP add up, while the picture itself is in IDAT.
- Why a picture prints at the wrong size: pHYs holds the resolution.
- Animated PNG files: acTL has the number of frames and plays, and fcTL the timing of each frame.

## What it does not do

It reads and never writes, so it cannot remove a chunk; for metadata, use the remover on this site. The checksums are compared, but the picture data is not unpacked. For a full verdict on a suspicious file, use the PNG validator. A chunk the page does not know is listed as such, with its name and length.`,
	features: [
		"Lists every chunk with its byte position, length and CRC result",
		"Reads the header: size, bit depth, color type and interlacing",
		"Shows the text of tEXt, zTXt and iTXt chunks, including the compressed ones",
		"Explains resolution, time, color profile, EXIF and animation chunks",
		"Warns about bytes after the end of the picture",
		"Exports the same list as JSON",
	],
	howToUse: {
		name: "How to inspect the chunks of a PNG",
		steps: [
			{ name: "Open the file", text: "Drop a PNG on Open PNG. Files with another format are refused, with a note on what they seem to be." },
			{ name: "Press List the chunks", text: "The list follows the order in the file, from IHDR to IEND." },
			{ name: "Look at the end", text: "Damaged checksums and stray bytes are collected under Problems." },
			{ name: "Save it", text: "Use Copy for the readable list, or download the JSON for a script." },
		],
	},
	faqs: [
		{ question: "Which chunks must every PNG have?", answer: "IHDR at the start, at least one IDAT with the picture, and IEND at the end. Pictures with a color table also need PLTE." },
		{ question: "Where is the prompt stored in an AI image?", answer: "If the generator saved one, it is usually in a tEXt or iTXt chunk near the top of the list. Many websites drop these chunks when you upload a picture." },
		{ question: "What does a CRC mismatch mean?", answer: "The bytes of that chunk have changed since the file was written, through damage or through an editor that forgot to update the checksum." },
		{ question: "Why are there several IDAT chunks?", answer: "Programs may split the picture data into pieces of any size. The pieces are joined before they are unpacked, so the number says nothing about quality." },
		{ question: "Can a PNG contain a GPS position?", answer: "Yes, in an eXIf chunk or in XMP inside an iTXt chunk. Both show up in this list." },
	],
	seoDescription: "List all chunks in a PNG with position, length and CRC. Reads hidden text, EXIF, XMP, DPI and APNG chunks, and exports the list as JSON.",
};

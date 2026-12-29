import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a photo, a transparent drawing and an animated AVIF. Browser versions:
// developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types
export const content: ManualToolContent = {
	whatItIs: `Convert AVIF to JPG when a photo editor, a phone gallery or an upload form does not know the .avif file you downloaded. The browser you are using decodes the picture, and this page saves it as a JPG that opens everywhere.

## Expect the file to double

AVIF is one of the tightest photo formats in use, and JPG dates from 1992. The same picture needs more room in the older one. A photo of 2016 × 2688 pixels, 566.8 KB as AVIF, gave:

- 1.27 MB at quality 90, about 2.3 times the size
- 815.0 KB at quality 75, 44% larger

If you get a JPG that is many times larger, the slider is set too high for a picture that was already compressed.

## What a JPG cannot take over

AVIF files may use 10 or 12 bits per color, which gives smooth skies and HDR brightness. JPG has 8. On an ordinary screen you will rarely see the difference, but strong corrections in an editor can turn a smooth sky into visible steps. For that kind of work start from the original file of the photographer or shop.

Transparent areas are filled with a solid color, white unless you change it. An animated AVIF gives its first frame.

## Does your browser know AVIF?

This page depends on the browser for the decoding. Chrome can do it from version 85, Firefox from 93, Safari from 16.1 and Edge from 121. In an older one the row shows an error in place of a picture. Updating the browser solves it.

## A shortcut worth trying

Many sites keep a JPG next to the AVIF and only hand out the smaller one to modern browsers. If you need the picture often, for example as a seller who downloads product photos from a supplier, ask for the JPG originals. They have been through one compression less than anything you can convert yourself.

## Date and camera data

AVIF pictures from websites almost never contain any. If yours came from a camera or an editor, switch on "Keep date, camera and place" to carry the information into the JPG. It is off at the start.`,
	features: [
		"Turns AVIF photos into standard JPG files",
		"Quality from 10 to 100 with the new size shown right away",
		"Fills transparent parts with a color you choose",
		"Copies camera data on request when the file has any",
		"Works through a list of files and saves them as one ZIP",
	],
	howToUse: {
		name: "How to convert AVIF to JPG",
		steps: [
			{ name: "Add AVIF files", text: "Drag one or more onto Choose AVIF files. Each picture gets a row below the settings." },
			{ name: "Balance size and quality", text: "Start at 90 and move down to 75 if the JPG has to stay small." },
			{ name: "Save the JPG", text: "Click Download in the row, or save the whole list as a ZIP." },
		],
	},
	faqs: [
		{ question: "What is an AVIF file?", answer: "A picture compressed with the method of the AV1 video format. Websites use it because pages load faster." },
		{ question: "Why does Windows or my editor not open it?", answer: "The program is older than its support for the format. An update may add it. A JPG works without one." },
		{ question: "Is quality lost?", answer: "Slightly, since JPG compresses the picture anew. At 90 the result looks the same as the AVIF at normal size." },
		{ question: "Should I choose PNG instead?", answer: "For a logo, a drawing or anything with a transparent background, yes. For a photo, PNG would be about seven times the size of the JPG." },
		{ question: "Can I convert JPG to AVIF here?", answer: "No. The page reads AVIF but does not write it. WebP is the smallest format it can save." },
	],
	seoDescription: "Convert AVIF to JPG for editors and upload forms that do not accept .avif. A 566.8 KB test photo became 815 KB at quality 75. Batch and ZIP included.",
};

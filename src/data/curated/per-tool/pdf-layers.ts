import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Some PDFs hold several drawings on top of each other that can be switched on and off, called layers. Building plans use them for walls, wiring and measurements, maps for roads and labels, and leaflets for language versions. This page lists the layers of a file and lets you decide which ones are visible when someone opens it.

## An example

Our test file had five layers: Plan, Notes, Stamp DRAFT, English and Hindi. Notes and Hindi were hidden. We switched Plan off and Hindi on. English went off by itself, because the author had put the two languages in a group where only one may show. Stamp DRAFT could not be changed at all, since it was locked. In the saved file, a second PDF program printed only the draft stamp and the Hindi text.

## What the setting changes

It changes the starting state that is stored in the file. A reader with a layers panel, such as Adobe Acrobat Reader or Firefox, still shows all layers and lets anyone switch them. Viewers without such a panel simply use the state you saved. That makes this handy for people who open the file on a phone and could never reach the hidden layer.

## Hidden is not removed

A layer that is switched off stays complete in the file. Do not use this to hide prices, names or remarks from the person you send the PDF to. To get rid of a layer for good, export the drawing again without it from the program it came from.

## No layers in your file?

Most PDFs have none. Word, Excel and scanners do not write them. AutoCAD, QGIS, Illustrator and InDesign can, but only when the export is set to keep layers. If the layers were flattened when the PDF was made, everything is one picture and there is nothing left to switch.`,
	features: [
		"Shows every layer by its name with its current state",
		"Saves a new starting state for on-screen display",
		"Respects locked layers and says why one cannot be changed",
		"Follows groups in which only one layer may be visible",
		"Leaves the drawing itself untouched",
	],
	howToUse: {
		name: "How to show or hide layers in a PDF",
		steps: [
			{ name: "Open the file", text: "Drop the PDF. Its layers are listed at once, or you are told that it has none." },
			{ name: "Flip the switches", text: "Turn each layer to Shown or Hidden." },
			{ name: "Save", text: "Press Save layer settings and check the preview, which already uses the new state." },
		],
	},
	faqs: [
		{ question: "Can I delete a layer here?", answer: "No. The tool only changes whether a layer is visible at the start. The content stays inside." },
		{ question: "How can I print only some layers?", answer: "Hide the others here and print the saved file. Some layers follow a separate print rule from the author, and the list says so." },
		{ question: "Why is a switch greyed out?", answer: "The author locked that layer, or it follows its own rules for screen and print." },
		{ question: "Can I merge all layers into one?", answer: "Not here. Printing the file to a new PDF with your system's print window usually does that, with the visible layers only." },
		{ question: "Can I add layers to a normal PDF?", answer: "No. Layers have to come from the program that made the drawing." },
	],
	seoDescription: "See the layers of a PDF plan, map or leaflet and choose which ones show when it opens. Hidden layers stay in the file and can be switched on again.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Checked with a two-layer PSD: opened, layer moved, picture added at 50% multiply with a mask,
// saved as PNG and PSD; the layers of the saved PSD were read back.
export const content: ManualToolContent = {
	whatItIs: `Edit pictures in layers in the browser: open several images or a Photoshop PSD, move and blend the layers, and save the result as a flat PNG or as a PSD that keeps the layers apart.

Each layer has a position, an opacity, a blend mode and, if you like, a mask. The list on the right shows them from top to bottom. Click one to select it, then drag it on the canvas, or type X and Y for an exact place.

## A small example

Place a logo over a photo so that it looks printed on:

- Drop the photo, then use Add images for the logo. It lands in the top left corner above the photo.
- Drag the logo to its place.
- Set Blend mode to multiply and Opacity to 50. White parts of the logo vanish and dark parts let the photo shine through.
- Export PSD keeps both layers for later, Export PNG gives you the picture to share.

## Masks

A mask is a gray picture that decides which parts of a layer show. White shows, black hides, and gray lets part of it through. Make one in any paint program: a white shape on black cuts that shape out of the layer, and a gradient from white to black fades it out. A mask with other dimensions is stretched to the size of the layer.

## Which PSD files open

The editor reads 8-bit RGB files with ordinary pixel layers and bitmap masks. It refuses files with layer groups, text layers, adjustment layers, smart objects, clipping or layer effects and tells you which layer is the problem. Opening them anyway would show a picture that does not match Photoshop. To use such a file, make a copy in Photoshop, rasterize or merge the layers named in the message, and save it again as an 8-bit RGB PSD.

The 16 blend modes include normal, multiply, screen, overlay, soft light, difference and luminosity.

## Limits

The canvas and each picture can have up to 16 million pixels and 8192 per side, with up to 64 layers and 32 million pixels in total. A 12-megapixel phone photo with one more of the same size fits, a third does not. Layers cannot be scaled or painted on here, so bring pictures to the right size first.`,
	features: [
		"Opens images and layered 8-bit RGB PSD files",
		"Moves layers by dragging, with arrow keys or by exact coordinates",
		"Opacity, 16 blend modes and grayscale masks for each layer",
		"Undo and redo for the last 12 steps",
		"Exports a flat PNG or a PSD with editable layers",
		"Names the layer that stops an unsupported PSD from opening",
	],
	howToUse: {
		name: "How to edit an image with layers",
		steps: [
			{ name: "Open the files", text: "Drop images or one PSD. The canvas takes the size of the largest picture." },
			{ name: "Arrange the stack", text: "Select a layer in the list and use Raise layer and Lower layer to change what lies on top." },
			{ name: "Place and blend", text: "Drag the layer on the canvas, then set Opacity and Blend mode or use Add mask." },
			{ name: "Export", text: "Press Export PNG or Export PSD, then the download button that appears below." },
		],
	},
	faqs: [
		{ question: "Can I open a PSD without Photoshop?", answer: "Yes, if it is an 8-bit RGB file made of ordinary pixel layers. Files with text, groups or effects are refused with a message that names the layer." },
		{ question: "Can I edit the text in a PSD?", answer: "No. Text layers are not supported, so they have to be rasterized before you save the PSD." },
		{ question: "How do I resize a layer?", answer: "You cannot do it on this page. Resize the picture first and add it again." },
		{ question: "Is the saved PSD the same as the one I opened?", answer: "The layers, their names, positions, opacity, blend modes and masks are kept. Opacity is stored in 256 steps, so 50% reads as 50.2% in some programs." },
		{ question: "What is the difference between PNG and PSD export?", answer: "PNG is one flat picture that every program shows. PSD keeps the layers so you can go on editing." },
		{ question: "Does it save my work?", answer: "No. Everything is gone when you close the page, so export a PSD before you leave." },
	],
	seoDescription: "Open images or an 8-bit RGB PSD as layers, set position, opacity, blend mode and masks, then export a flat PNG or a PSD with its layers.",
};

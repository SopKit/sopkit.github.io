import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/engines/model-preview.js, src/lib/model/viewport.ts and ModelWorkspace.tsx, with STL, OBJ, PLY, GLB, glTF and 3MF files.
export const content: ManualToolContent = {
	whatItIs: `Open a GLB, glTF, STL, OBJ, PLY or 3MF file and turn it around in the browser. You also get its measurements: size, triangles, surface area and, for closed bodies, the volume.

The model stays on your device. That matters for parts under development and for files from customers, which many people cannot upload to a web service.

## Files that belong together

GLB, STL, PLY and 3MF are single files. The other two are often split up:

- OBJ keeps its colors in an .mtl file and its textures in images
- glTF may keep its shape in a .bin file and its textures in images

Select or drop all of them together. If one is missing, the model still appears where possible, and a note names what was not found.

## Example: a box from CAD

An STL of a box with edges of 10, 20 and 30 gave these details:

- Size 10 × 20 × 30 units, 12 triangles
- Surface area 2,200 square units
- Volume 6,000 cubic units, closed surface

Both results are what you get by hand. An STL stores no unit, and slicers read the numbers as millimeters, so this box has 6 cubic centimeters. If a part shows up as 0.39 × 0.79 × 1.18, it was exported in inches.

## Is it ready for 3D printing?

Look at Closed surface. A printable body has no holes: every edge belongs to two triangles. If the page says No, a slicer has to guess what is inside and what is outside, and no volume can be given. The Wireframe switch helps to find very fine or stretched triangles.

This check does not replace a slicer. Walls that are too thin, overhangs and surfaces that cut through each other are not examined.

## Lying on its side?

glTF counts upward along Y, while most CAD and printing programs use Z. If a part lies on its back, turn on Z points up. The file itself is not changed.

## What it cannot open

- Models compressed with Draco or textures in the KTX2 format; export them without that compression
- FBX, STEP, SolidWorks and Blender files; export them as GLB for viewing or as STL for printing
- Files above 200 MB or models above 4 million triangles`,
	features: [
		"GLB, glTF, STL, OBJ with MTL, PLY and 3MF, including textures and colors",
		"Plays the animations stored in a glTF or GLB file",
		"Size, triangle count, surface area, volume and a check for open edges",
		"Fixed views from the front, back, top and right, plus wireframe and grid",
		"Turns with mouse, touch or keyboard",
		"PNG picture of the model from the angle you chose",
	],
	howToUse: {
		name: "How to view a 3D file online",
		steps: [
			{ name: "Open the model", text: "Drop your model on the page. For OBJ and glTF, add the .mtl, .bin and picture files in the same step. Show a sample model gives you something to try." },
			{ name: "Move around it", text: "Drag to turn, scroll or pinch to zoom, and drag with the right button or two fingers to move." },
			{ name: "Pick a view", text: "Press Front, Back, Top or Right for a straight view, and Wireframe to see the triangles." },
			{ name: "Read Details", text: "Compare the size with what you expect. A factor of 25.4 or 1000 points to a mistake with units." },
			{ name: "Save a picture", text: "Press Save picture for a PNG of what you see." },
		],
	},
	faqs: [
		{ question: "How can I open an STL file without a CAD program?", answer: "Drop it on this page. You can turn it, measure its outer size and see whether the surface is closed." },
		{ question: "Which is better, GLB or glTF?", answer: "They hold the same data. GLB packs everything into one file and is easier to send; glTF is text with separate files and easier to edit." },
		{ question: "Why is my model grey?", answer: "STL has no colors at all. An OBJ needs its .mtl file and pictures, so open them together with the model." },
		{ question: "Can I change or convert the model here?", answer: "No, this is a viewer. Use a program such as Blender to edit it or to save it in another format." },
		{ question: "Why does it say there is no volume?", answer: "The surface has open edges, so inside and outside cannot be told apart. Repair the mesh in your CAD or slicing program and open it again." },
		{ question: "Can I turn a model on my phone?", answer: "Yes. Turn with one finger, zoom and move with two. Very large models may not fit into the memory of a phone." },
	],
	seoDescription: "Open GLB, glTF, STL, OBJ, PLY and 3MF files in the browser. Turn the model, play animations, and read its size, surface area, volume and triangles.",
};

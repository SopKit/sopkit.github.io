import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A halftone draws a picture with dots of one solid ink. Big dots make dark areas, small dots make light ones, and from a distance the eye blends them into gray. Load a photo, choose the distance between the dots, press Make halftone, and save a PNG in the style of a newspaper, a comic or a screen print.

## Dot spacing is the main control

Dot spacing (px) is the distance from the middle of one dot to the next. A small number shows more detail, a large one gives a bolder pattern. What counts is how many dots fit across the subject. In our test portrait the head was about 145 pixels wide. At a spacing of 12 it was only 12 dots across, and the face was gone. At 6, with 24 dots, eyes, hair and chin could be made out again. So divide the width of the head by about 30 and start there: a head 600 pixels wide takes a spacing of 20.

For print, divide the resolution by the spacing to get lines per inch. A 300 dpi file with a spacing of 12 prints 25 dots per inch, which is a coarse poster dot. Newspapers use around 85 lines per inch, which would be a spacing of 3.5 at 300 dpi.

## True tones

The size of each dot is calculated from the average brightness of its cell, so the ink covers the right share of the paper. We tested a flat gray of 128 with black dots: the average of the finished picture was 130.5. At this spacing of 12 pixels, each dot has a radius of about 4.8 pixels. In darker areas the dots touch and leave small white diamonds, and full black closes completely. Raise Contrast (%) if a soft photo gives dots of nearly the same size everywhere.

## Angle

At 0 degrees the dots stand in rows and columns, which the eye picks up as lines. At 45, the default, the grid is less obvious and the picture comes forward. The angle has no effect on brightness.

## One ink or four

One ink color prints with the Dot color on the Background you choose. Red dots on cream or white dots on dark blue work as well as black on white.

Four inks (CMYK) splits the photo into cyan, magenta, yellow and black, gives each ink its own angle, and lays the four screens over each other like a color comic. With the angle at 45, black sits at 45, cyan at 15, magenta at 75 and yellow at 0 degrees. Look closely and you see the small rosettes known from printed magazines. The colors imitate printing inks and are duller than the photo.

## For shirts and layouts

Turn on Transparent background to get only the dots, ready to be placed on a colored shirt or shape. The output is always PNG with smooth dot edges. It is a pixel picture, not a vector file, so make it at the final size. A four-ink file is a composite for the screen. A screen printer needs one film per ink.`,
	features: [
		"Dot spacing from 3 to 200 pixels",
		"Screen angle from 0 to 90 degrees",
		"One ink in any color, or four overlapping CMYK screens",
		"Dot area matches the tone of the photo, up to solid black",
		"Transparent background for shirts and layers",
		"Contrast control before the dots are made",
		"Smooth dot edges in a full-size PNG",
	],
	howToUse: {
		name: "How to make a halftone from a photo",
		steps: [
			{ name: "Add a photo", text: "High contrast and a simple background help. Crop close to the subject." },
			{ name: "Set the dots", text: "Enter Dot spacing (px). Try 8 for detail and 20 for a bold look, and keep the angle at 45." },
			{ name: "Choose the ink", text: "One ink color with your own Dot color and Background, or Four inks (CMYK) for the comic look." },
			{ name: "Make and save", text: "Press Make halftone, view it at full size and download the PNG." },
		],
	},
	faqs: [
		{ question: "Why does the preview show stripes or waves?", answer: "The preview is scaled down, and the dot grid clashes with the pixels of your screen. Open the downloaded file at 100% to judge it." },
		{ question: "What dot size gives a comic book look?", answer: "A large spacing relative to the picture, about one hundredth of its width, together with four inks and raised contrast." },
		{ question: "Can I use it for screen printing?", answer: "For one ink, yes: black dots on a transparent background print well as a film. For several inks you need separate files, which this tool does not make." },
		{ question: "Is a halftone the same as dithering?", answer: "Both fake gray with solid color. A halftone changes the size of dots on a fixed grid, and dithering scatters pixels of equal size." },
		{ question: "Why can I no longer recognize the face?", answer: "The dots are too large for it. Lower the spacing or crop closer." },
		{ question: "Can I get square or line patterns?", answer: "No, the tool draws round dots only." },
	],
	seoDescription: "Turn a photo into a halftone with your own dot spacing, angle and ink color, or four CMYK screens like a color comic. Transparent PNG for shirts and layouts.",
};

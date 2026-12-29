import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add a Windows title bar to a screenshot: the title on the left, the minimize, maximize and close symbols on the right, and either the rounded corners of Windows 11 or the square ones of Windows 10.

Typical uses are a manual or a help article where all pictures should look alike, and captures that lost their frame because only a part of the screen was cut out.

## Windows can capture a whole window itself

Alt+Print Screen copies the active window. In the Snipping Tool, choose Window mode. Both give you the real title bar with the real program name, which is what you want for a bug report. A drawn frame is for looks, not for evidence.

## Measurements

The bar is 32 px high on a capture 1280 px wide and changes in proportion. A 1440 × 900 picture therefore becomes 1440 × 936, or 1642 × 1138 with the starting background around it. Each of the three buttons takes the width of 46 px at that scale, so in a very narrow capture, below about 200 px, little room is left for a title.

## Getting a consistent set

For a guide with many pictures, decide on four things once and keep them: the capture width, light or dark bar, corners, and background. Resize the program window to the same size before every capture. Different capture widths are the usual reason why text looks large in one picture and small in the next.

Dark suits programs in dark mode. Rounded or square is a matter of what your readers have on their desk. Microsoft ended support for Windows 10 on 14 October 2025, which speaks for the rounded version in a new guide.

## Printing

White backgrounds save ink and avoid gray edges. Choose One color, set it to white, and turn Shadow off, because a soft shadow prints as a dirty rim on many office printers.

The frame carries no Windows logo, and this page has no connection to Microsoft.`,
	features: [
		"Minimize, maximize and close symbols drawn as sharp lines at any size",
		"Rounded Windows 11 corners or square Windows 10 corners",
		"Title on the left, shortened when it does not fit",
		"Light and dark title bar",
		"Background in one color, as a gradient or left transparent",
		"Leaves the capture itself unchanged",
	],
	howToUse: {
		name: "How to add a Windows frame",
		steps: [
			{ name: "Drop the capture", text: "Any picture works, also one from a phone or a Mac." },
			{ name: "Name the window", text: "Type the program or file name in Window title." },
			{ name: "Choose the version", text: "Set Title bar to Light or Dark, and Corners to rounded or square." },
			{ name: "Finish", text: "Set the background, press Make mockup and download the PNG." },
		],
	},
	faqs: [
		{ question: "Can I add the program's icon next to the title?", answer: "No, only text. An icon has to be part of the capture or added later in an editor." },
		{ question: "What if my screenshot already has a title bar?", answer: "You would get two. Crop the old one away first." },
		{ question: "Which setting looks right in Word?", answer: "Transparent with the shadow off, or a space of 0. Word then places only the window in the text." },
		{ question: "Does it support the old Windows 7 look?", answer: "No. Only the flat Windows 10 and Windows 11 styles are available." },
		{ question: "How large can the screenshot be?", answer: "The finished picture may have up to 64 million pixels, enough for a 4K or 5K screen with space around it." },
	],
	seoDescription: "Add a Windows 11 or Windows 10 title bar to a screenshot, with your own window title, light or dark, and a plain, gradient or clear background.",
};

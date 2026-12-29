import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pixel density is the number of pixels along the diagonal divided by the diagonal in inches. A 27-inch 4K monitor has 163.2 pixels per inch (PPI). Enter a screen's resolution and size to get its density, megapixels, dot pitch, real width and height, and the distance from which single pixels stop being visible.

## The formula with real numbers

PPI = √(width² + height²) ÷ diagonal. For 3840 × 2160 the diagonal is 4,405.8 pixels, and 4,405.8 ÷ 27 = 163.2. The two pixel counts alone say nothing about sharpness, because the same 3840 × 2160 on a 55-inch TV is only 80.1 PPI.

## Comparing screens before you buy

- 24-inch Full HD: 91.8 PPI
- 27-inch Full HD: 81.6 PPI
- 27-inch QHD: 108.8 PPI
- 32-inch 4K: 137.7 PPI
- 27-inch 4K: 163.2 PPI

A 27-inch Full HD screen has no more pixels than a 24-inch one. They are just larger, and text looks coarser.

## Sitting distance

A person with 20/20 vision separates details of about one arcminute. Pixels blend from about 95 cm on the 24-inch Full HD monitor and from 54 cm on the 27-inch 4K one. If you sit farther away than that figure, a denser screen will not look any sharper to you.

## Why your answer may differ from the maker's

Published diagonals are rounded. A phone sold as 6.1 inches with 1179 × 2556 pixels works out to 461.4 PPI, while Apple states 460 for the iPhone 15. Its footnote gives the true diagonal as 6.12 inches, and typing that in gives 459.9. Rounded corners do not change the figure, because the diagonal is measured as if the corners were square.

## Physical pixels, not scaled ones

Enter the panel's own resolution. If Windows or macOS runs a 4K monitor at 150% scaling, a web page reports 2560 × 1440. Using that number would give the wrong density.

## For pictures

Leave out the diagonal and you still get the megapixels, the aspect ratio and the usual name of the format, such as Full HD or 4K UHD.`,
	features: [
		"PPI to one decimal, with two decimals when you copy it",
		"Dot pitch in millimeters, as monitor data sheets list it",
		"Real width and height of the screen in centimeters and inches",
		"Distance at which pixels blend for 20/20 vision",
		"Six typical screens to start from",
		"Diagonal in inches or centimeters",
	],
	howToUse: {
		name: "How to find the PPI of a screen",
		steps: [
			{ name: "Enter the resolution", text: "Type Width (pixels) and Height (pixels) from the spec sheet." },
			{ name: "Enter the size", text: "Type the Diagonal and set Diagonal unit to inches or centimeters." },
			{ name: "Read Pixel density", text: "The large number is the PPI. Dot pitch, screen area and viewing distance are listed under it." },
			{ name: "Try another screen", text: "Tap one of the typical screens, such as 27\" QHD, to compare." },
		],
	},
	faqs: [
		{ question: "What is a good PPI for a monitor?", answer: "It depends on distance. At 60 cm, about 145 PPI is the point where 20/20 eyes stop seeing pixels; many people are happy with 90 to 110." },
		{ question: "How many megapixels is 4K?", answer: "3840 × 2160 is 8.29 megapixels, four times Full HD at 2.07." },
		{ question: "Is a higher PPI always better?", answer: "No. It costs graphics power and battery, and beyond the blending distance you cannot see the gain." },
		{ question: "What is dot pitch?", answer: "The distance from one pixel to the next in millimeters: 25.4 divided by the PPI. On a 27-inch 4K monitor it is 0.156 mm." },
		{ question: "Can the page detect my own screen?", answer: "No. A browser does not know the physical size of the screen, so the diagonal has to come from you." },
	],
	seoDescription: "Get the PPI of any screen from its resolution and diagonal, with megapixels, dot pitch, real size and the distance where pixels blend. 27-inch 4K: 163 PPI.",
};

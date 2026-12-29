import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/css/contrast.ts, ContrastCheckerTool.tsx, and WCAG 2.2 (relative luminance, SC 1.4.3, 1.4.6 and 1.4.11).
export const content: ManualToolContent = {
	whatItIs: `Enter a text color and a background color to get their contrast ratio and a pass or fail for WCAG AA and AAA. If the pair fails, the checker offers the nearest color that passes, with the same hue.

## What the numbers must be

- 4.5:1 for normal text at level AA, and 7:1 at level AAA
- 3:1 for large text at AA, and 4.5:1 at AAA
- 3:1 at AA for icons, the borders of fields and buttons, and the parts of a chart that carry meaning

Large means at least 18 point, which is 24 CSS pixels, or 14 point when the text is bold, which is 18.66 pixels. Most laws and contracts that mention web accessibility ask for level AA.

## Two pairs worth knowing

Grey #767676 on white has 4.54:1 and is the lightest neutral grey that passes AA for normal text. One step lighter, #777777, reaches 4.478, shown here as 4.47:1, and fails. Some checkers round that to 4.5, which is why designs with #777 keep failing audits. This page rounds down and never up, so a failing pair cannot look like a passing one.

A bright orange such as #ff6600 on white reaches only 2.93:1, too little even for a large heading. The checker proposes #d64300 for normal text at AA and #a52e00 for AAA. If the orange is a brand color that must stay, it can also move the other side: on #2f2f2f the same orange passes AA.

## How the ratio comes about

Each color gets a relative luminance between 0 for black and 1 for white. Red, green and blue are first converted from their screen values to amounts of light, then added with the weights 0.2126, 0.7152 and 0.0722, since the eye is most sensitive to green. The ratio is (lighter + 0.05) / (darker + 0.05), and so it runs from 1:1 for two equal colors to 21:1 for black and white.

## What a pass does not tell you

The formula knows nothing about font weight, spacing or glare. Thin type at 4.5:1 can still be tiring to read, and a light grey on black can look weaker than its ratio suggests. Text over a photo needs a check at the brightest and the darkest place behind the words. Color must also not be the only sign: a link within a paragraph needs an underline or another mark besides its color.

A transparent background is handled as well. A field for the color behind it appears, and the ratio is taken from the mixture that people see.`,
	features: [
		"Contrast ratio by the WCAG 2.2 formula, rounded down so that near misses stay visible",
		"Separate results for normal text, large text, and icons and borders",
		"Nearest passing text color and background color for AA and AAA, applied with one press",
		"Takes HEX, RGB, HSL, LAB, OKLCH and CSS names, with transparency",
		"Live sample in the real sizes: 16 px, 18.66 px bold, 24 px and a bordered button",
		"Swap button for checking a dark theme",
	],
	howToUse: {
		name: "How to check the contrast of two colors",
		steps: [
			{ name: "Set Text color", text: "Type the value, open the color field, or take it from the screen with the pipette." },
			{ name: "Set Background color", text: "Enter the color behind the text. If it is partly transparent, fill in Color behind the background as well." },
			{ name: "Read the ratio", text: "Look at the line that fits your use: Normal text, Large text, or Icons and borders." },
			{ name: "Repair a failing pair", text: "Press one of the values under Nearest colors that pass and copy it from the field." },
		],
	},
	faqs: [
		{ question: "What is a good contrast ratio?", answer: "At least 4.5:1 for body text. Aim for 7:1 if people read long passages or if many of your readers have low vision." },
		{ question: "Do logos and disabled buttons have to pass?", answer: "No. WCAG exempts logos, decoration and controls that are switched off." },
		{ question: "Why do other checkers show 4.5:1 for #777777?", answer: "Tools that round to one decimal print 4.5, although the value is just below it and the requirement is not met." },
		{ question: "Does dark text on light count differently from light on dark?", answer: "Not in WCAG 2: swapping the two colors gives the same ratio. Newer proposals such as APCA treat the two cases differently, but no version of WCAG that is in force uses them." },
		{ question: "Does placeholder text in a form need 4.5:1?", answer: "Yes. It is text that people have to read, so the same limit applies." },
		{ question: "Which color should I change?", answer: "Usually the text, because a background color tends to be used in many more places. The page shows a proposal for both sides." },
	],
	seoDescription: "Check the WCAG contrast ratio of two colors for AA and AAA, for normal text, large text and icons. If it fails, get the nearest color that passes.",
};

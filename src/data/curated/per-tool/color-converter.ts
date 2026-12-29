import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/css/color-formats.ts, ColorConverterTool.tsx, and the sample values in CSS Color Module Level 4.
export const content: ManualToolContent = {
	whatItIs: `Type or pick a color and read it as HEX, RGB, HSL, HWB, LAB, LCH, OKLAB, OKLCH, HSV and CMYK at the same time. Each line can be copied on its own and is written the way CSS expects it.

The field accepts all of these notations, a CSS name such as rebeccapurple, a bare list such as 255, 99, 71, and color() values from wide-gamut color spaces. You never have to say which notation you are entering.

## One color, read nine ways

Enter oklch(70% 0.15 40), a warm orange. The converter answers:

- HEX #eb7a52
- RGB rgb(235 122 82)
- HSL hsl(15.8 79.1% 62%)
- HWB hwb(15.8 32% 8%)
- LAB lab(64.0565% 42.2118 42.4424)
- LCH lch(64.0565% 59.8598 45.156)

Note the three lightness figures: 70% in OKLCH, 64% in LAB and 62% in HSL. They describe the same orange on three different scales, so a lightness value cannot be moved from one notation to another.

## Which notation to use

HEX is the short form that every design program understands. RGB says the same with numbers from 0 to 255 and is the easiest to read when a script calculates colors.

HSL and HWB are convenient for quick changes by hand, but their lightness is not what the eye sees: hsl(60 100% 50%) yellow looks far brighter than hsl(240 100% 50%) blue, although both say 50%. LAB, LCH, OKLAB and OKLCH were made to follow human vision. If you build a row of shades that should look evenly spaced, work in OKLCH and change only its first number.

## Colors that a normal screen cannot show

LAB, OKLCH and color(display-p3 …) can name colors outside sRGB, the range that HEX covers. The green color(display-p3 0 1 0) is one. For such a color the page gives the closest sRGB match, #00fb29, keeps the original values in the LAB and OK lines, and says that it did so.

## Limits

- CMYK is worked out with the plain formula. Real print colors depend on ink, paper and the printer profile, so ask the print shop for its values.
- Transparency is kept in every CSS notation. HSV and CMYK have no place for it.
- Rounding to HEX leaves 256 steps per channel. Going from OKLCH to HEX and back can therefore change the last digits.`,
	features: [
		"Reads HEX, RGB, HSL, HWB, HSV, LAB, LCH, OKLAB, OKLCH, color() and CSS color names without a format switch",
		"Shows ten notations of the color at once, each with its own copy button",
		"Color field and, in browsers that have one, an eyedropper that reads a pixel from the screen",
		"Keeps the alpha value in all CSS notations",
		"Says when a color lies outside sRGB and gives the closest color that fits",
	],
	howToUse: {
		name: "How to convert a color",
		steps: [
			{ name: "Enter the color", text: "Type or paste a value into Color, or press the color field next to it to pick one." },
			{ name: "Pick from the screen", text: "In Chrome and Edge, the pipette button lets you click any pixel, also outside the browser window." },
			{ name: "Read the list", text: "The same color in every notation updates while you type." },
			{ name: "Copy", text: "Use Copy beside one line, or Copy all for the whole list." },
		],
	},
	faqs: [
		{ question: "How do I turn RGB into HEX?", answer: "Paste the RGB value, for example rgb(14 165 233) or just 14, 165, 233, and copy the HEX line. By hand, write each of the three numbers in base 16 with two digits: 14 is 0e, 165 is a5 and 233 is e9, which gives #0ea5e9." },
		{ question: "Why is the lightness in LAB different from HSL?", answer: "HSL takes the middle between the strongest and weakest channel. LAB weighs the channels by how bright they look to people, so green counts far more than blue." },
		{ question: "Which browsers understand OKLCH?", answer: "Chrome and Edge from version 111, Safari from 15.4 and Firefox from 113. For older ones, write a HEX line before the OKLCH line; they skip the one they do not know." },
		{ question: "What do the four and eight digit HEX codes mean?", answer: "The extra digits are the opacity. #ffd84d80 is #ffd84d at 50%, because 80 in base 16 is 128 out of 255." },
		{ question: "Why does the pipette button not appear for me?", answer: "It needs the EyeDropper function of the browser, which Firefox and Safari do not offer. The color field works everywhere." },
	],
	seoDescription: "Convert any color between HEX, RGB, HSL, HWB, LAB, LCH, OKLAB, OKLCH, HSV and CMYK. Paste one value or a CSS name and copy the notation you need.",
};

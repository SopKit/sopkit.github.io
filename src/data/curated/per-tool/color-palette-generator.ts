import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/css/palette.ts and ColorPaletteGenerator.tsx. The codes in the text come from the tool.
export const content: ManualToolContent = {
	whatItIs: `Give this generator one HEX color and it builds a palette around it: neighbors, opposites, three or four evenly spread colors, or nine shades from light to dark. The result can be copied as CSS variables, SCSS, a Tailwind CSS 4 theme, JSON or plain codes.

Your start color is always part of a harmony palette, unchanged. That matters if it is a brand color that has to match elsewhere.

## The six rules, shown on #6366f1

The generator turns the hue of an indigo like #6366f1 around the color wheel and leaves saturation and lightness as they are.

- Analogous gives #63adf1, #6366f1 and #a763f1, the neighbors 30 degrees to each side. It is calm and close together.
- Opposite adds #f1ee63, a yellow at 180 degrees. Use it sparingly, for one button or one mark.
- Split takes the two colors beside the opposite, which is softer than the direct opposite.
- Triadic uses three hues that are 120 degrees apart.
- Tetradic uses four hues, 90 degrees apart. Let one lead and keep the others small.
- Shades keeps the hue and changes only the lightness, from #e8e8fd to #050633.

## Turning the colors into a design

A set of equally strong colors is not a layout yet. A common way to start is to take one hue in several shades for backgrounds, borders and text, one accent for actions, and a neutral grey. The Shades tab covers the first part, and one of the harmony tabs provides the accent.

Check every combination of text and background before you use it. A harmonic pair can still be unreadable: yellow and white fit together on the wheel, but no one can read one on the other.

## Good to know

The wheel here is the HSL wheel used in web development, in which yellow lies opposite blue. Painters use another wheel, with orange opposite blue, so books on painting name other pairs.

HSL also treats colors of very different brightness alike. In a triadic palette, the green will look brighter than the violet although both have the same lightness value. If you need shades that look evenly spaced, adjust the result in a color space such as OKLCH.`,
	features: [
		"Analogous, opposite, split, triadic and tetradic harmonies, plus a nine-step shade scale",
		"Your own HEX code stays exactly as you typed it",
		"Export as CSS variables, SCSS variables, a Tailwind CSS 4 theme block, JSON or a comma-separated list",
		"Random start color for when you have no idea yet",
		"Copy a single color by pressing the button below its field",
	],
	howToUse: {
		name: "How to make a color palette from one color",
		steps: [
			{ name: "Choose the start color", text: "Type a code into Start color (HEX), use the color field, or press Random color." },
			{ name: "Pick a rule", text: "Open Analogous, Opposite, Split, Triadic, Tetradic or Shades. The fields below follow at once." },
			{ name: "Choose the format", text: "Set Copy as to the kind of code your project uses." },
			{ name: "Take it with you", text: "Press Copy palette, or Download for a file." },
		],
	},
	faqs: [
		{ question: "How many colors should a website have?", answer: "One main color, one accent and a range of greys is enough for most sites. Add shades of those before you add another hue." },
		{ question: "How do I use the Tailwind export?", answer: "Paste the @theme block into the CSS file that imports Tailwind CSS 4. Classes such as bg- and text- with the names in the block then exist. Tailwind 3 keeps its colors in a JavaScript file, so take the JSON export there." },
		{ question: "Why does the shade scale not contain my exact color?", answer: "The scale uses fixed lightness steps so that every hue gets the same row. Replace the step closest to your color with the original code if you need it." },
		{ question: "What is the difference between Opposite and Split?", answer: "Opposite uses the hue directly across the wheel. Split uses the two hues next to it, which contrasts less sharply." },
		{ question: "Can I take a palette from a photo?", answer: "Not here. Use the image color picker to read a color from the picture, then enter its HEX code as the start color." },
	],
	seoDescription: "Build a color palette from one HEX code: analogous, opposite, split, triadic, tetradic or nine shades. Copy it as CSS, SCSS, Tailwind 4 or JSON.",
};

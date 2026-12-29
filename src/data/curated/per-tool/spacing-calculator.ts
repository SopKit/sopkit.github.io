import type { ManualToolContent } from "../../tool-manual-content";

// Checked against the spacing entry in src/lib/engines/design.js and tests/unit/spacing-calculator.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Choose a base step such as 4 pixels, and this generator writes a full set of spacing values as CSS custom properties in rem or px. Paste the block into your style sheet and use the names for every margin, padding and gap.

A fixed set of distances is what makes a page look tidy. If one card has 15 pixels of padding, the next 18 and the third 20, the eye notices that something is off. With eight or ten allowed values, that question does not come up any more.

## The default scale

A base of 4 pixels with growing gaps and ten sizes gives:

- space-1 is 0.25rem (4 px), space-2 is 0.5rem (8 px), space-3 is 0.75rem (12 px)
- space-4 is 1rem (16 px), space-6 is 1.5rem (24 px), space-8 is 2rem (32 px)
- space-12 is 3rem (48 px), space-16 is 4rem (64 px)
- space-24 is 6rem (96 px), space-32 is 8rem (128 px)

The number in a name is the multiple of the base, so space-6 is six times 4 pixels. You can add a step later without renaming the others. Tailwind CSS counts in the same way: its p-6 is also 1.5rem.

## Three ways to grow

- Growing gaps has small steps at the start and large ones at the end. It suits most interfaces: between 4 and 8 pixels the difference is obvious, between 124 and 128 nobody sees it.
- Every step gives 1, 2, 3, 4, 5 and so on. Use it for dense screens such as tables and tools.
- Doubling gives 1, 2, 4, 8, 16. There is little choice left, which can be a good thing in a small project.

## 4 or 8 pixels

Both divide evenly into the common screen densities, so edges stay sharp. A base of 8 gives a calm, open layout and few values. A base of 4 also covers the gap between an icon and its label, or the padding of a small tag, where 8 is too coarse.

## rem or px

rem follows the font size that a reader has set in the browser. Space around text then grows with the text, and nothing gets cramped. px stays the same whatever the reader chooses, which is right for hairlines and for shadows. If your style sheet sets another font size on the html element, enter it as Root font size (px), or all rem values will be off.`,
	features: [
		"CSS custom properties for up to 40 spacing sizes from one base step",
		"Growing, even or doubling steps",
		"Output in rem or px with your own root font size",
		"Names that carry the multiple, so new steps fit in later",
		"Bar drawing of the scale with the pixel values, as SVG",
	],
	howToUse: {
		name: "How to make a spacing scale in CSS",
		steps: [
			{ name: "Set the base", text: "Enter Base step (px). 4 and 8 are the usual choices." },
			{ name: "Choose the growth", text: "Under Steps, take Growing gaps, Every step or Doubling, and set Number of sizes." },
			{ name: "Choose the unit", text: "Set Output unit to rem or px. For rem, check Root font size (px)." },
			{ name: "Use it", text: "Copy the :root block into your CSS and write, for example, padding: var(--space-4)." },
		],
	},
	faqs: [
		{ question: "How many spacing values does a website need?", answer: "Six to ten are enough for most sites. If you often need a value between two steps, the base is too coarse." },
		{ question: "What is the 8-point grid?", answer: "A habit from interface design: all distances and most sizes are multiples of 8. Set the base step to 8 to get it." },
		{ question: "How do I convert a single pixel value to rem?", answer: "Divide it by the root font size, normally 16, so 24 px is 1.5rem. The PX to REM converter does it for a whole list." },
		{ question: "Can spacing change with the screen width?", answer: "Yes. Either redefine the custom properties in a media query, or use a clamp() value for the large steps." },
		{ question: "Should margins and paddings use the same scale?", answer: "Yes, and gap as well. One scale for all three is what keeps distances alike across a page." },
	],
	seoDescription: "Turn a 4 or 8 pixel base step into a spacing scale: CSS custom properties in rem or px with growing, even or doubling steps, ready to paste.",
};

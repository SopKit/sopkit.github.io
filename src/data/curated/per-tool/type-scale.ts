import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A type scale is a set of font sizes in which each step is the one before multiplied by a fixed ratio. Give this page a base size and a ratio, and it draws the scale and writes the sizes as CSS variables.

## A scale in numbers

Base 16 pixels, ratio 1.25 (major third), two steps down and five up:

- Step -2: 10.24 px
- Step -1: 12.8 px
- Base: 16 px
- Step 1: 20 px
- Step 2: 25 px
- Step 3: 31.25 px
- Step 4: 39.06 px
- Step 5: 48.83 px

The CSS has the same values in rem, from --type-sm2: 0.64rem to --type-lg5: 3.0518rem. Use them as font-size: var(--type-lg3); for a second-level heading and so on.

## Picking a ratio

The names come from musical intervals, but what counts is how fast the sizes separate. After five steps from 16 pixels you arrive at very different headings:

- 1.125, major second: 28.8 px. Good for dashboards, admin pages and dense documentation.
- 1.2, minor third: 39.8 px. A calm choice for apps and shops.
- 1.25, major third: 48.8 px. Fits most websites and blogs.
- 1.333, perfect fourth: 67.4 px. For articles and landing pages with strong headings.
- 1.618, golden ratio: 177.4 px. Dramatic, and rarely usable beyond three steps.

If none fits, choose Custom and type your own number between 1.01 and 3.

## Turning the scale into a system

Six or seven sizes are enough for most sites. A common assignment is the base for paragraphs, step -1 for captions, and steps 1 to 5 for headings from h5 or h4 up to h1. Skip a step if two headings look too alike.

Line height should shrink as text grows. Around 1.5 to 1.6 suits the base, and 1.1 to 1.2 suits the largest sizes.

Do not use every small step just because it is there. In the example, 10.24 pixels is too small for reading. Set Smaller steps to 1, or start from a base of 18.

## Fixed sizes and phones

These sizes do not react to the screen. A 49-pixel heading that looks right on a laptop can fill a phone after three words. Two solutions are common: define the variables again with a smaller ratio inside a media query, or turn the largest two or three into clamp() values.

## About the preview

Lines are shown at their true size up to 72 pixels. Anything above that is drawn at 72 and marked, so that the picture stays readable. The preview uses a bold sans-serif from your device and not your website's font. The picture can be downloaded as an SVG.`,
	features: [
		"Eight named ratios from 1.067 to 1.618, or a custom one",
		"Up to 6 smaller and 9 larger steps around the base",
		"CSS variables in rem or px, ready for :root",
		"Separate root font size for sites that do not use 16 pixels",
		"Preview of every step with its size in pixels, downloadable as SVG",
	],
	howToUse: {
		name: "How to build a type scale",
		steps: [
			{ name: "Set the base", text: "Enter the size of your paragraph text in Base font size (px), usually 16 to 18." },
			{ name: "Choose the ratio", text: "Pick one under Scale ratio, or select Custom and fill in the custom ratio." },
			{ name: "Set the steps", text: "Enter how many Smaller steps and Larger steps you need." },
			{ name: "Build and copy", text: "Press Build scale, look at the preview and copy the :root block into your style sheet." },
		],
	},
	faqs: [
		{ question: "Which type scale ratio is best?", answer: "For websites, 1.2 to 1.25 is a safe range. Smaller ratios suit pages with much information, larger ones suit pages with few words." },
		{ question: "Should I round the sizes to whole pixels?", answer: "You do not have to, browsers handle fractions. Rounding to whole pixels is fine if your design program or team prefers it." },
		{ question: "How do I use the scale with Tailwind?", answer: "In Tailwind 4, put the values under @theme with names such as --text-lg. In version 3, add them to theme.fontSize in the configuration file." },
		{ question: "Can I have two ratios in one design?", answer: "Yes. Many sites use a small ratio on phones and a larger one on desktops, with the same variable names in both." },
		{ question: "Why use rem and not px?", answer: "Rem follows the default font size set in the browser, so people who need larger text get it. Pixels ignore that setting, though page zoom still works." },
	],
	seoDescription: "Build a set of font sizes from a base and a ratio such as 1.25, preview every step and copy the sizes as CSS variables in rem or px.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Try the CSS filter functions on a sample or on your own picture, see original and result side by side, and copy one filter line. Functions you have not changed are left out of the code.

## What the nine sliders do

- Blur softens everything, in px
- Brightness multiplies the colours, Contrast pushes them away from middle grey
- Saturation makes colours stronger or paler. 0% is the same as full grayscale
- Hue rotation turns the colours around the wheel
- Grayscale, Sepia and Invert go from none to complete
- Opacity makes the element see-through

## The order changes the result

A filter list is worked through from left to right, each step on the result of the last one. Take the grey #999999. brightness(200%) contrast(50%) gives #bfbfbf. Swap the two and you get pure white, #ffffff, because now the doubling comes last and runs into the limit. In the same way sepia after grayscale tints a picture brown, and grayscale after sepia takes the tint out again.

This tool always writes the functions in the order of the sliders. If you need another order, move them in the code after copying.

## Hue rotation is only roughly right

You might expect pure yellow, turned by 180 degrees, to become pure blue. It becomes #dadaff, a very pale lilac, and pure blue becomes #252500, almost black. The function keeps the brightness the eye sees, more or less, and cuts off what does not fit. So check each colour that matters, such as a logo, and do not use the function to work out brand colours.

## Blur at the edges

A blurred picture fades out at its rim, because the browser mixes in the empty space around it. Wrap it in a box with overflow: hidden and enlarge the picture a little, with transform: scale(1.05), to push the soft rim outside.

## Two things that go wrong in real pages

A filter on a parent works on everything in it, text too, and cannot be undone on a child. Put it on the picture and not on the card.

It also changes how position: fixed works inside. The fixed element is placed from the filtered box and scrolls with it. This happens with a filter that changes nothing visible as well, so set filter: none when you do not need it.

## The picture file stays as it is

CSS changes only what the browser shows. Anyone who saves the picture gets the original. To store the look in the file, use the image filters tool on this site.`,
	features: [
		"All colour and blur functions of the filter property",
		"Original and filtered version side by side",
		"Your own picture as the test, opened in the browser and not uploaded",
		"Only the functions you changed appear in the code",
		"Presets for black and white, old photo, faded, punchy, negative and out of focus",
		"The CSS to copy, or a finished page to download",
	],
	howToUse: {
		name: "How to make a CSS filter",
		steps: [
			{ name: "Bring a picture", text: "Drop one on Try it on your picture, or work with the sample." },
			{ name: "Start from a look", text: "Press Old photo, Faded or another preset, or No filter to begin at zero." },
			{ name: "Move the sliders", text: "Change one at a time and compare Original with Filtered." },
			{ name: "Copy the line", text: "Copy the CSS and put class=\"filtered\" on your picture." },
		],
	},
	faqs: [
		{ question: "How do I add the colour back on hover?", answer: "Write a second rule, .filtered:hover { filter: none; }, and give the class transition: filter 0.2s." },
		{ question: "Why is there no drop-shadow here?", answer: "It belongs to filter too, but is a shadow with its own offsets and colour. Add it by hand at the end of the line: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))." },
		{ question: "Can I invert a page for a quick dark mode?", answer: "invert(100%) hue-rotate(180deg) turns white into black and keeps colours near their hue. Photos are inverted as well, so apply the same filter to them once more." },
		{ question: "Are CSS filters slow?", answer: "The colour functions are cheap. Blur gets more expensive with its radius and the size of the element, above all when it is animated." },
		{ question: "Do filters need a prefix?", answer: "No. All browsers of the last years accept filter without -webkit-." },
	],
	seoDescription: "Try brightness, contrast, sepia, hue-rotate, blur and more on your own picture and copy one CSS filter line. Explains why the order changes the colours.",
};

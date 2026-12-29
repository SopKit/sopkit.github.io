import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a button or card in the neo-brutalist style: thick dark border, flat bright colour, and a shadow with a hard edge. You can point at the button in the preview and press it, since it runs the same code you copy.

## The parts of the style

The shadow is box-shadow: 6px 6px 0 #111111. The third number is the blur, and zero makes the edge hard. Border and shadow share one colour, so they look like one solid block behind the button. The fill is bright and has no gradient.

The press is the fun part. On hover the button moves 3px to the right and down while its shadow shrinks to 3px, so the shadow stays where it is and the button seems to sink. When pressed it moves the full 6px and the shadow is gone.

## A small bug in most versions of this effect

If you click close to the left or top edge, the button moves away from under the pointer. The browser sees the press on the button and the release beside it, and reports no click. We tried it with the usual code: clicks 1, 2, 4 and 5px from the left edge did nothing, and at 8px the button worked.

The code here adds an invisible ::before that covers the old place while the pointer is on the button. The same clicks then all arrived. The shadow is not part of the clickable area, and that is fine.

## Bright does not mean readable

Yellow #ffd84d with near-black text has 13.65:1, far above the 4.5:1 for normal text. White text on the same yellow would fail badly. The tool chooses black or white text for you by measuring both. It also compares the border with the page, since a dark outline on a dark page takes away the very thing that makes this style easy to use.

It is one of the few fashionable styles that is good for accessibility: every control has a strong outline. Keep that, and do not take away the focus ring. The code draws one outside the shadow for people who use the keyboard.

## Do not overdo it

Offsets of 4 to 8px suit buttons and cards. Larger ones need free space at the right and below, because a shadow takes no room in the layout and will lie over its neighbour. Use the moving version only for things that can be clicked. A card that moves but leads nowhere is a promise you do not keep, so the Card option has no hover.`,
	features: [
		"Button with hover, press and keyboard focus states, all live in the preview",
		"Card version without movement",
		"Border width, shadow offset and corner radius to set",
		"Text colour picked by contrast, with the ratio shown",
		"Clicks near the edge are not lost while the button moves",
		"No animation for visitors who asked for less motion",
	],
	howToUse: {
		name: "How to make a neo-brutalist button",
		steps: [
			{ name: "Choose the element", text: "Set Element to Button with hover and press, or Card, no movement." },
			{ name: "Choose colours", text: "Set the Surface colour and one Border and shadow colour." },
			{ name: "Set the weight", text: "Move Border width and Shadow offset. 3px and 6px are a good start." },
			{ name: "Press it", text: "Click the button in the preview, also near its left edge, and reach it with the Tab key." },
			{ name: "Copy the code", text: "Copy the CSS and the HTML." },
		],
	},
	faqs: [
		{ question: "What is neo-brutalism in web design?", answer: "A style with black outlines, hard shadows, plain bright colours and simple type. It borrows its name from brutalist architecture, which showed its raw material." },
		{ question: "Which fonts go with it?", answer: "Bold sans-serif and monospaced ones. The code sets only the weight and takes the font of your page." },
		{ question: "Should the corners be round?", answer: "Both are common. 0px looks strict, and 60px turns a normal button into a pill. The shadow follows the shape in either case." },
		{ question: "Can I use the class on a link?", answer: "Yes. Put it on an a element and add display: inline-block and text-decoration: none, because a link is inline and underlined by default." },
		{ question: "Does moving the button shift the rest of the page?", answer: "No. transform moves only the picture of the button, so nothing around it is laid out again." },
	],
	seoDescription: "Make a hard-shadow button with hover, press and focus states you can try in the preview. The copied CSS does not lose clicks near the button edge.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Design a button and copy CSS that covers all of its states: at rest, under the pointer, pressed, reached with the keyboard, and disabled. Hover over the preview, click it and press Tab to see each one.

## What a button needs besides a colour

Many generators stop at the resting look. Then the hover is missing, a keyboard user cannot see where they are, and a disabled button looks like a live one. The code here contains:

- :hover with another shade of the same colour
- :active, one pixel down, so that a press is felt
- :focus-visible, a 3px ring with a gap, shown for the keyboard and not after a mouse click
- :disabled at half opacity
- a rule that switches off the transition for people who asked for less motion

## Colour and contrast

You choose one accent colour and the tool works out the rest. The default #5949e8 with white text has 5.92:1 at rest and 7.49:1 on hover, both above the 4.5:1 that WCAG asks for.

Mid-tone greens and oranges are where people go wrong. White on the popular green #22c55e has only 2.27:1. The tool writes near-black text there, which gives 8.28:1. In the outline style a pale accent cannot be used for text on white at all, so for yellow #facc15 the text and border become the darker #8a700c.

## Size

The height follows from the text size, the line height and the padding. With 16px text and 11px above and below, the button is 46px high. WCAG 2.2 asks for a target of at least 24px. For thumbs 44px is the usual advice, so 14px text with 10px of padding, 41.5px in total, is a little small for a phone.

Set no fixed height or width. Text in other languages is often longer, and visitors may enlarge it. Padding lets the button grow.

## Four styles, one order

Use Solid for the single most important action on a screen. Outline or Soft tint suit the second one, for example Cancel beside Save. When every button is solid, none stands out. Neo-brutal is a look of its own, with a separate generator that offers more settings.

## Button or link?

If it does something on this page, use a button element with type="button". Without a type, a button inside a form sends the form. If it opens another page, use a link; the class works on both, since the code already removes the underline.`,
	features: [
		"Solid, outline, soft tint and neo-brutal styles",
		"Hover, pressed, keyboard focus and disabled states in the code and in the preview",
		"Text colour chosen by contrast, with the ratios at rest and on hover",
		"The height of the finished button in px",
		"Works on button and a elements",
		"CSS and HTML to copy, without a framework",
	],
	howToUse: {
		name: "How to make a CSS button",
		steps: [
			{ name: "Write the label", text: "Type the Button text. A verb such as Save or Send is clearer than OK." },
			{ name: "Choose style and colour", text: "Pick a Style and an Accent colour. The hover shade and the text colour follow." },
			{ name: "Set the size", text: "Change Text size, Side padding, Top and bottom padding and Corner radius, and watch the height under the preview." },
			{ name: "Try the states", text: "Point at the button, press it, and move to it with the Tab key." },
			{ name: "Copy the CSS and HTML", text: "Add the class button to your own elements, or rename it in both places." },
		],
	},
	faqs: [
		{ question: "Why does the ring not show when I click?", answer: ":focus-visible leaves it out after a mouse click and shows it for the keyboard. That is intended; do not remove the rule." },
		{ question: "How do I make a pill shape?", answer: "Take the preset Pill, or any corner radius larger than half the height." },
		{ question: "Can I use the font of my page?", answer: "The code says font: inherit, so the button takes it. Without that line browsers use a small system font for buttons." },
		{ question: "How do I add an icon?", answer: "Put an svg before the text and add gap: 8px to the class. The button is an inline flex box and centres both." },
		{ question: "Does a disabled button need contrast?", answer: "WCAG makes an exception for it. But visitors may wonder why nothing works, so a live button that explains what is missing is often kinder." },
	],
	seoDescription: "Design a button with hover, pressed, focus and disabled states and copy plain CSS and HTML. Shows text contrast and the finished height in pixels.",
};

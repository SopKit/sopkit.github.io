import type { ManualToolContent } from "../../tool-manual-content";

// Icons: Lucide 0.515, ISC licence (node_modules/lucide-react/LICENSE).
export const content: ManualToolContent = {
	whatItIs: `Type a name, choose an icon, a font and two or three colours, and save the logo as a PNG up to 4,000 pixels wide or as an SVG. Six ready designs for your name stand at the side, so you can start from one of those instead of an empty page.

## Start with the ideas, then change them

Kind of business sets which icons the ideas draw from: cups and wheat for food, spanners and houses for repairs, paw prints and leaves for nature. Press a design to load it. Back to my last design returns the one you had before. Show other ideas mixes the lists again. These are combinations of fixed parts, not drawings made for you, and the page says so.

## Which arrangement for which place

- Mark on the left suits a website header and a van. The sample, a leaf beside Northfield with a tagline, comes out about three times as wide as it is high.
- Mark on top works on a shop sign, a T-shirt and a business card.
- Mark only, or Initials in a ring, is for the round profile picture, where a name would be too small to read. Set Canvas to Square for it.
- Name only is worth a look before you add anything. Plenty of good logos are a word in one colour.

Save two versions, one wide and one square, with the same colours.

## Colours that hold up

When the text or the mark comes too close to the background, a line under the drawing gives the contrast, for example 2.1 to 1, and asks for 3 or more. Pale yellow on white fails there and also fails on a sunny window. Try the logo once in black on white: if the shape works like that, stamps, receipts and engraving will work too.

## PNG or SVG

The PNG is a picture of exactly what you see. With Transparent background ticked it can lie on a photo or a coloured header. 2,000 pixels are enough for a letterhead, and 4,000 give 34 cm at 300 dots per inch.

The SVG scales to any size, but its letters stay letters. On a computer without the same font, another one takes its place. For a printer, open the file on your own computer in a drawing program, convert the text to outlines there, and send that version.

## Whose logo is it

You may use what you make for your business. The icons come from Lucide, an open set that many apps and sites use as well, so another company can have the same leaf. That is fine for a market stall or a first website. If you plan to register a trade mark, have a mark drawn that nobody else has, and use this page to find the direction.`,
	features: [
		"54 icons in nine business themes, or initials in a ring",
		"Six ready designs for your name, renewed on request",
		"Five arrangements and a square canvas for profile pictures",
		"PNG at 512, 1,000, 2,000 or 4,000 pixels, with a transparent background if you like",
		"SVG with the real icon shapes",
		"Warning when a colour is hard to see on the background",
	],
	howToUse: {
		name: "How to make a simple logo",
		steps: [
			{ name: "Enter Name and Tagline", text: "Leave the tagline empty for a small logo, since it is the first thing to become unreadable." },
			{ name: "Choose Kind of business", text: "Then press one of the Ideas for this name to load it." },
			{ name: "Adjust Arrangement, Font and colours", text: "The large drawing at the top shows what will be saved." },
			{ name: "Save PNG or Save SVG", text: "Pick the PNG size first. The file is named after your business." },
		],
	},
	faqs: [
		{ question: "Can I use the logo commercially?", answer: "Yes. The icon licence allows commercial use, and the rest is your own text in a font from your computer." },
		{ question: "Can I trademark it?", answer: "The name may qualify. The stock icon is a weak basis, because everybody may use the same one." },
		{ question: "Is this an AI logo maker?", answer: "No. The ideas are put together from lists of icons, fonts and colour sets on your device." },
		{ question: "Why does the font look different on another computer?", answer: "The page uses fonts that are installed on the device, such as Georgia or Arial. The PNG keeps the look, the SVG depends on the font being there." },
		{ question: "Can I upload my own icon?", answer: "Not here. Save the name with a transparent background and combine the two in an image editor." },
		{ question: "What size do I need for a favicon?", answer: "Save Mark only on a square canvas at 512 pixels and turn it into an icon file. Fine details vanish at 16 pixels, so choose a plain icon." },
	],
	seoDescription: "Make a simple logo from your business name, 54 icons and your colours. Six ready designs to start from, saved as PNG up to 4,000 px or as SVG. No sign-up.",
};

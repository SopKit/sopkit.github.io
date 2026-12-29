import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/fonts/stacks.ts and FontPairingTool.tsx. Font lists follow the Modern Font Stacks project (CC0).
export const content: ManualToolContent = {
	whatItIs: `Set a heading and a paragraph in two different fonts, adjust size, weight and line height, and copy the CSS when the pair works. The choices are font lists that computers and phones already have, and you can add your own font files.

Nothing is loaded from Google Fonts or any other font service, neither by this page nor by the CSS it gives you. A site that uses these lists shows its text at once, with no font download and no visitor address passed to a third party.

## How a font list works

Slab serif, for example, stands for Rockwell, 'Rockwell Nova', 'Roboto Slab', 'DejaVu Serif', 'Sitka Small', serif. The browser takes the first name it finds. Macs and Windows machines with Microsoft Office show Rockwell, many Linux systems show DejaVu Serif, and a phone with none of them falls back to its standard serif.

The look therefore differs a little from device to device. The line below each choice tells you which font your own device uses. On the Linux machine where we checked the page, the pair Slab and sans was shown as DejaVu Serif over DejaVu Sans.

## Five pairs to start from

- Slab and sans: a sturdy heading over a friendly text face
- Sans and serif: modern headline, book-like paragraphs
- Didone and old style: strong thick and thin strokes over a quiet reading face, for magazines
- Industrial and grotesque: narrow, technical headline
- One family: the same font twice, told apart by size and weight only

## What makes two fonts fit

They should be clearly different or the same. A serif over a sans works because nobody takes the difference for a mistake. Two similar sans serifs look like an error. Keep the decorated face for the few large words and use the plain one for everything that is read at length.

Compare the height of the small letters, too. If the heading font has much larger small letters than the text font, it will look bigger than its size says. Lower Heading size until the two sit well together.

For body text, 16 to 20 pixels with a line height between 1.4 and 1.7 is a safe range. Headings need less, around 1.1 to 1.25, since their lines are short.`,
	features: [
		"Fifteen font lists made of fonts that ship with Windows, macOS, iOS, Android and Linux",
		"Shows which font of the list your device really uses",
		"Your own TTF, OTF, WOFF or WOFF2 files for either role, kept in the tab",
		"Sliders for size, line height and heading weight, and your own sample text",
		"CSS for body and headings, including the @font-face rule for your files",
	],
	howToUse: {
		name: "How to find a font pair",
		steps: [
			{ name: "Take a pair", text: "Press one of the buttons under Start from a pair." },
			{ name: "Change one side", text: "Choose another Heading font or Text font, or press Swap the fonts." },
			{ name: "Add your files", text: "Drop your fonts on Try your own font files. They then appear in both lists under Your files." },
			{ name: "Tune it", text: "Move the sliders under Size and spacing and replace the sample with a real headline and paragraph from your site." },
			{ name: "Copy the CSS", text: "Press Copy CSS or Download, and put the rules into your style sheet." },
		],
	},
	faqs: [
		{ question: "Can I try a Google font here?", answer: "Yes, if you download the font file from Google Fonts first and drop it on the page. We do not load it from Google's servers, so that your address is not sent there." },
		{ question: "How many fonts should a website use?", answer: "Two are enough for almost every site: one for headings, one for text. A third one for code is fine." },
		{ question: "Are system fonts really on every device?", answer: "Each single font is not, which is why every choice is a list that ends in a generic name such as serif. The text always appears; only the exact face can differ." },
		{ question: "Do I need a license for these fonts?", answer: "Not for naming them in CSS, since the visitor's own copy is used. If you upload a font file to your site, its license has to allow web use." },
		{ question: "Why does the weight slider change nothing at some values?", answer: "Most fonts have only a regular and a bold cut. The browser picks the nearest one. A variable font can show every step." },
	],
	seoDescription: "Try heading and body fonts together with your own text, sizes and line heights. Uses fonts devices already have or your own files, and gives the CSS.",
};

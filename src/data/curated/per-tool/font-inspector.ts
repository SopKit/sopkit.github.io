import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/fonts/inspect.ts and FontInspectorTool.tsx. Character counts were compared with fontconfig.
export const content: ManualToolContent = {
	whatItIs: `Open a font file to see it with your own text and to read what is stored in it: name, version, weight, number of characters, metrics, license and embedding permission. It takes TTF, OTF, WOFF, WOFF2 and TTC files, and nothing has to be installed.

The file is read in your browser. It is not uploaded, and this page loads no fonts from Google or another service.

## What you get, on a real file

KaTeX_Main-Bold.ttf, the bold face of the KaTeX math library, gives this:

- Family KaTeX_Main, style Bold, weight 700, version 1.1
- 280 glyphs for 277 characters, 50.1 KB
- 1000 units per em, ascender 951, descender -268
- x-height 450, cap height 686
- Embedding permission: installable, no limits set
- License: SIL Open Font License 1.1

Below that, the page compares your sample with the character set. For the line À Ç É Ñ Ö ß € £ ₹ it reports that À Ç É Ñ Ö € and ₹ are missing. This is the quickest way to find out before a launch that a font has no euro sign, no rupee sign or no Polish letters. Without that check you would see a letter from some other font in the middle of a word.

## Reading the values

Units per em is the grid the letters are drawn on, usually 1000 or 2048. Ascender and descender decide how much room a line takes. Two fonts with the same size in CSS can look very different in size, and the x-height explains it: divide it by the units per em, and a higher result means larger small letters.

The number of glyphs is often higher than the number of characters, because a font can hold several shapes for one letter, such as small capitals or ligatures.

Embedding permission is a flag that the maker set. It tells programs such as Word whether they may put the font into a document. It does not replace the license text, which is shown as well if the file has one.

## Variable fonts and web fonts

For a variable font, the page lists the axes with their ranges and turns on a Weight slider. It also writes an @font-face rule with the right name, weight and range that you can paste into your CSS.

WOFF2 files are compressed with Brotli, and some browsers do not let a page unpack that format. In that case you still get the preview, but not the details. Open the TTF or OTF version of the font to see them.`,
	features: [
		"Preview with your own text, any size, and every weight of a variable font",
		"Names, version, designer, copyright and license as written in the file",
		"Vertical metrics, x-height, cap height and the embedding permission",
		"List of the characters in your sample that the font does not contain",
		"Character map by Unicode block with the coverage of each block",
		"Ready @font-face rule for the file",
	],
	howToUse: {
		name: "How to preview a font without installing it",
		steps: [
			{ name: "Open the file", text: "Drop a font on the page or click to choose one." },
			{ name: "Write your words", text: "Put a real headline, name or price into Sample text and change Size." },
			{ name: "Look for gaps", text: "Read the line below the sample. It names each character that another font has to draw." },
			{ name: "Read the details", text: "What the file says lists the metadata. Copy details puts all of it on the clipboard." },
			{ name: "Use it on a site", text: "Copy the @font-face rule and correct the path to where you store the file." },
		],
	},
	faqs: [
		{ question: "How do I find out what weight a font file is?", answer: "Open it and read the Weight line. 400 is regular, 500 medium, 600 semibold and 700 bold. The file name is not reliable, since anyone can rename a file." },
		{ question: "Does this tell me which font is in a picture?", answer: "No. It reads font files only. To see which fonts a PDF contains, use the PDF fonts tool." },
		{ question: "Am I allowed to use the font on my website?", answer: "Read the License lines. Open licenses such as the SIL Open Font License permit it; many commercial fonts sell a separate web license. An empty field does not mean that the font is free." },
		{ question: "Which format should I put on a website?", answer: "WOFF2. All current browsers read it, and it is much smaller than TTF. The TTF or OTF original is for installing on a computer." },
		{ question: "What is a TTC file?", answer: "A collection of several fonts in one file, common for system fonts on Macs and Windows. The page says how many fonts it holds and shows the first one." },
	],
	seoDescription: "Preview a TTF, OTF, WOFF or WOFF2 font without installing it. See its weight, metrics, license and character map, and which letters are missing.",
};

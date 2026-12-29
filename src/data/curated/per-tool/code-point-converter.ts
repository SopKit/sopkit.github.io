import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against the Unicode Standard (code points, surrogates, ZWJ
// sequences), RFC 3629 (UTF-8) and ECMA-262 (string escapes).
export const content: ManualToolContent = {
	whatItIs: `Every character has a number in Unicode, written as U+ and hexadecimal digits: A is U+0041, € is U+20AC. Enter text to get the code point of each character, or enter code points to get the text. The result can also be written as decimal numbers, JavaScript escapes, HTML references, UTF-8 bytes or UTF-16 units.

## One line, six notations

The sample text Aé€🌐 comes out like this:

- U+0041 U+00E9 U+20AC U+1F310
- 65 233 8364 127760 in decimal
- \\u0041\\u00E9\\u20AC\\u{1F310} as JavaScript escapes
- &#x41;&#xE9;&#x20AC;&#x1F310; as HTML references
- 41 C3 A9 E2 82 AC F0 9F 8C 90 in UTF-8
- 0041 00E9 20AC D83C DF10 in UTF-16

The globe shows why these differ. It is one code point, four bytes in UTF-8, and two units in UTF-16, which is why JavaScript says its length is 2.

## Finding out what is really in a text

Turn on "One per line, with the character" when two strings look the same and are not. Three cases explain most of the surprises:

- é can be one code point, U+00E9, or two, U+0065 followed by U+0301, a separate accent. File names from older Macs often contain the second kind.
- 👩‍💻 is three code points: U+1F469, the invisible joiner U+200D and U+1F4BB. Delete the joiner and it falls apart into a woman and a laptop.
- A normal space is U+0020. If you see U+00A0 or U+200B, the text holds a no-break space or a zero-width space.

Letters from other alphabets that imitate Latin ones show up in the same way: a Cyrillic а is U+0430, not U+0061.

## Entering code points

Separate them with spaces or commas and mix the forms if you like: D83C DF10 U+0041 0x20AC returns 🌐A€. The first two are a surrogate pair and are joined into one character. Half of such a pair, for example D83C alone, is refused with an explanation, and so is anything above 10FFFF, the last code point there is.

Numbers without a prefix are read as hexadecimal, because that is how Unicode charts print them. For decimal, write &#8364; and not 8364.`,
	features: [
		"Text to code points in six notations, and back again",
		"Works by code point, so emoji and rare scripts are not cut in half",
		"One-per-line view that names spaces, joiners and other invisible characters",
		"Reads U+, 0x, \\u, \\u{ }, &#x and &# forms and plain hexadecimal, mixed",
		"Joins UTF-16 surrogate pairs and explains a lone half",
	],
	howToUse: {
		name: "How to convert text to Unicode code points",
		steps: [
			{ name: "Enter it", text: "Paste a character, a word or a list of codes into Text or code points." },
			{ name: "Pick the direction", text: "Under Convert, choose Text to code points or Code points to text." },
			{ name: "Pick the notation", text: "Set Write code points as. It applies when you convert from text." },
			{ name: "Convert", text: "Press Convert. The heading above the result counts the code points." },
		],
	},
	faqs: [
		{ question: "What is the difference between a code point and a character?", answer: "A code point is one number in Unicode. What you see as one character may be several of them, as with flags, family emoji and letters with separate accents." },
		{ question: "How do I find the Unicode of a symbol?", answer: "Copy the symbol, paste it here and press Convert. The number after U+ is what character maps and fonts list." },
		{ question: "Is Unicode the same as UTF-8?", answer: "No. Unicode gives each character a number, and UTF-8 is one way to store that number as bytes. The euro sign is number 20AC and the bytes E2 82 AC." },
		{ question: "How do I write an emoji in JavaScript?", answer: "Use the brace form, such as \\u{1F310}. The form with four digits only reaches U+FFFF, so an emoji would need two of them." },
		{ question: "What does U+FFFD mean?", answer: "It is the replacement character �. A program put it there because it could not read the original bytes, and the lost character cannot be recovered from it." },
	],
	seoDescription: "Convert text to Unicode code points (U+0041), decimal, JavaScript, HTML, UTF-8 or UTF-16, and turn code points back into text. Emoji safe.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste text written in decorative letters, such as 𝗯𝗼𝗹𝗱, 𝓬𝓾𝓻𝓼𝓲𝓿𝓮, ⓑⓤⓑⓑⓛⓔ, ꜱᴍᴀʟʟ ᴄᴀᴘꜱ or s̶t̶r̶u̶c̶k̶ ̶o̶u̶t̶, and this converter gives you the same words in normal letters. Those styles are not fonts, so the "clear formatting" command in an editor leaves them exactly as they were. Every letter has to be swapped for the ordinary one it imitates.

## When you need this

- A CV or profile. Software that sorts applications may not recognise 𝗠𝗮𝗻𝗮𝗴𝗲𝗿 as the word Manager.
- A customer list or spreadsheet, where two spellings of one name will not match or sort together.
- Text for someone who listens to it. Screen readers often spell decorative letters out by symbol name.
- A quotation or translation. Translation tools do better with ordinary letters.

## Example

The page opens with a decorated profile line. It has bold sans, italic, bold script, small caps, bubbles and struck-out words. The plain version reads:

"Product Manager | shipping since 2014
Pune ⇄ berlin · Open to work · no calls"

The status line says Letters replaced: 47 and Line and accent marks removed: 8. The eight are the strokes through "no calls". The arrow and the dots are untouched, because they are real symbols and not letters in disguise. Notice that "berlin" is small: small caps carry no sign of which letters were capitals, so those you have to restore.

## What is recognised

Bold, italic, script, blackletter, outline and monospaced letters and digits. Circled, squared and bracketed letters, filled or not. Small caps, superscript letters and full-width letters. Characters replaced opens a list of everything that was swapped, with its code, which is useful if you want to know what a strange letter is.

Things that look special and are not decoration stay as they are: ½, m², ™, …, accents, flags, and all text in Hindi, Arabic, Chinese and other scripts. Many converters apply a blanket rule called NFKC, which turns ½ into 1⁄2 and ² into 2. This one does not.

## Marks and upside-down text

Remove strike-through, underline and glitch marks deletes lines drawn through or under letters, and the piles of accents known as Zalgo text. One or two accents on a letter are left, so café is safe.

If the text looks upside down, a button offers to turn it over. The letters are replaced and each line is reversed.

## What it cannot undo

Some generators borrow letters from living alphabets because they look similar, for example a Cyrillic or Cherokee letter for an English one. Those are real letters, and changing them would damage genuine text, so they stay.`,
	features: [
		"Handles bold, italic, script, blackletter, outline, monospaced, bubble, square, small-caps, superscript and full-width letters",
		"Removes strike-through, underline and stacked glitch marks, with a switch to keep them",
		"Spots upside-down text and turns it the right way up",
		"Keeps fractions, trademark signs, accents, emoji, flags and other alphabets",
		"Lists every character it replaced, with its Unicode number",
	],
	howToUse: {
		name: "How to convert fancy text to normal text",
		steps: [
			{ name: "Paste it", text: "Put the decorated text in Styled text. The clean version appears in Plain text straight away." },
			{ name: "Check the status line", text: "It says how many letters and marks were changed, or that there was nothing to change." },
			{ name: "Adjust", text: "Under What to clean, keep the drawn lines by switching off their removal, or switch on Text is upside down." },
			{ name: "Copy", text: "Press Copy plain text, then restore any capitals that small caps or square letters lost." },
		],
	},
	faqs: [
		{ question: "Why does clear formatting not remove fancy letters?", answer: "There is no formatting to clear. The bold or curly look belongs to the characters themselves, so they must be replaced." },
		{ question: "Why did nothing change in my text?", answer: "Either it already uses ordinary letters, or its look-alikes are real letters of another alphabet, which the tool leaves alone on purpose." },
		{ question: "Can it read text with a lot of marks above and below the letters?", answer: "Yes. Where three or more accents are stacked on one letter, they are all removed. The base letters remain." },
		{ question: "Will it break Hindi or accented text?", answer: "No. Vowel signs and normal accents are kept, and only decorative copies of Latin letters and digits are changed." },
		{ question: "What about real bold text copied from Word?", answer: "That loses its bold as soon as you paste it into any plain text box, including this one. No conversion is needed." },
	],
	seoDescription: "Convert bold, cursive, bubble, small caps or struck-out Unicode letters back to normal text. Keeps ½, ™, accents, emoji and other alphabets as they are.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Translate text into Morse code and back. "SOS, Priya!" becomes "... --- ... --..-- / .--. .-. .. -.-- .- -.-.--", with a space between letters and a slash between words.

## Reading the result

A dot is short, a dash is three times as long. Between the signs of one letter there is a pause of one dot, between letters three, between words seven. In writing, a space and a slash stand for those pauses. That is why spaces matter so much: ".." is I, and ". ." is two times E.

Common letters have short codes. E is a single dot, T a single dash, while Q and Y need four signs. Alfred Vail counted the letters in a printer's type case for this in the 1830s and 40s.

## What can be translated

Letters a to z, digits and the usual punctuation of the international standard, ITU-R M.1677. The letter é has a sign of its own there, ..-.., and other accented letters are sent as their plain form. Hindi and other scripts have no place in that standard, and the tool names the characters it had to leave out.

Capitals do not exist in Morse. After translating back, everything is in capital letters.

## SOS is not three letters

The distress call is sent as one sign without pauses: ...---... The letters S, O, S describe it but have no meaning of their own. It was chosen because it is easy to recognise. Do not send it for fun by radio or light where others may take it seriously.

## Learning by ear

The written form is good for puzzles and bracelets. If you want to understand Morse, learn the sounds from the first day and do not count dots.`,
	features: [
		"Works in both directions",
		"Letters, digits and punctuation of the international standard",
		"Slash between words, space between letters",
		"é has its own sign, other accents are reduced to the plain letter",
		"Says which characters have no code",
	],
	howToUse: {
		name: "How to translate Morse code",
		steps: [
			{ name: "Choose the direction", text: "Set Direction to Encode for text or Decode for Morse." },
			{ name: "Enter the text", text: "For Morse, leave a space between letters and a slash between words." },
			{ name: "Run it", text: "Press Run Morse Code." },
			{ name: "Check the notes", text: "Characters without a code are listed under the result." },
		],
	},
	faqs: [
		{ question: "How do I write \"I love you\" in Morse code?", answer: ".. / .-.. --- ...- . / -.-- --- ..-" },
		{ question: "Which signs can I use for dots and dashes?", answer: "The dot, the middle dot and the bullet all count as a dot. Hyphens and longer dashes count as a dash." },
		{ question: "Is Morse code still used?", answer: "Yes, by radio amateurs and in navigation beacons, which send their name in Morse. Ships stopped using it for distress calls in 1999." },
		{ question: "Can I hear the result?", answer: "Not here. This page writes the signs only." },
	],
	seoDescription: "Translate text to Morse code and back with letters, digits and punctuation of the international standard. Shows pauses clearly and names unknown signs.",
};

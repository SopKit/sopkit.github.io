import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type or paste text and read it backwards. "Stressed" comes out as "dessertS", and three more modes turn the order of the words, the letters inside each word, or the lines.

## Four ways to turn a text around

This is what each mode does with "Stressed? Eat desserts."

- Letters: .stressed taE ?dessertS
- Word order: desserts. Eat Stressed?
- Each word: ?dessertS taE .stressed
- Line order: nothing changes, because there is only one line. A list of ten lines would start with the tenth.

Punctuation moves with its neighbours. The question mark sits before the reversed word, just as it would in a mirror.

With several lines, each line is turned on its own and stays in its place. Switch on Turn the lines around too if the whole text should start with its last character.

## Accents and emoji survive

Many reversers cut a text into code units. An emoji with a skin tone then falls apart into two pictures, and the accent of é lands on the letter next to it. Here a visible character is one piece: "Café 👍🏽" becomes "👍🏽 éfaC". The same holds for Hindi, where a consonant and its vowel sign belong together, and for flags and family emoji.

## What people use it for

- Checking a palindrome. The page tells you when your text reads the same both ways, ignoring spaces, capitals and punctuation, as in "Never odd or even".
- Reversing a ranking, a log or a list of dates so that the newest entry comes first.
- Puzzles, treasure hunts and usernames.
- Testing how a program handles unusual input.

## What it cannot do

This is not mirror writing. The letters change places but keep their shape, so a reversed word will not look right in a mirror. For letters that are turned on their head there is an upside down text tool. It is no secret code either: anybody can paste the result back and press the same button, which is also how you undo it with Use as input.`,
	features: [
		"Reverses letters, word order, each word, or the order of lines",
		"Keeps emoji, accents and Hindi letters whole",
		"Says when a text is a palindrome",
		"Turns many lines at once and keeps them in place, unless you want the opposite",
		"Result can go straight back into the input box",
	],
	howToUse: {
		name: "How to reverse text",
		steps: [
			{ name: "Put in the text", text: "Type or paste it into Your text." },
			{ name: "Choose what turns", text: "Pick Letters, Word order, Each word or Line order. The result changes at once." },
			{ name: "Take the result", text: "Press Copy text, or Use as input to turn it a second way." },
		],
	},
	faqs: [
		{ question: "How do I write a sentence backwards?", answer: "Choose Letters for a full reversal from the last character to the first. Choose Word order if the words should stay readable and only their order should change." },
		{ question: "How do I reverse a list?", answer: "Paste it with one entry on each line and choose Line order. The last entry comes first." },
		{ question: "Why does my reversed text start with a full stop?", answer: "The full stop was the last character, so it is now the first one. Delete it from the input if you do not want it." },
		{ question: "Is a phrase like Was it a car or a cat I saw a palindrome?", answer: "Yes. The check ignores spaces, capitals and punctuation, which is the usual rule for whole sentences." },
		{ question: "Can I reverse numbers?", answer: "Yes, digits are treated like letters: 2026 becomes 6202. Leading zeros stay, because the result is text and not a calculation." },
	],
	seoDescription: "Reverse text by letters, by words, inside each word or line by line. Emoji, accents and Hindi letters stay whole, and palindromes are pointed out.",
};

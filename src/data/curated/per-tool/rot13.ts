import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Encode or decode ROT13. Each letter moves 13 places in the alphabet: A becomes N, B becomes O, and N becomes A. As the alphabet has 26 letters, doing it twice gives the original.

## One button for both directions

Hello becomes Uryyb, and Uryyb becomes Hello. There is no separate setting for decoding. Capitals stay capitals. Digits, punctuation, accents and other scripts are not changed, so a web address keeps its colon and slashes.

## What people use it for

It hides text from the eyes and not from an attacker. In Usenet groups of the 1980s, it covered jokes and the solution of riddles, so nobody read them by accident. Today you meet it in puzzle hunts, geocaching hints, beginner tasks of security contests and as a gag in the settings of programs. Windows stores names of started programs in its registry this way.

It is no protection for passwords, keys or private data. Anyone recognises it at a glance: the word gur stands for "the", and naq, vf or gb show up again and again.

## Relatives

ROT13 is the Caesar cipher with a step of 13. For other steps, use the Caesar tool, which can also try all of them. ROT47 moves digits and signs too. Base64 often looks similar to beginners, but contains digits and = at the end and is a coding for data.

In a terminal, tr 'A-Za-z' 'N-ZA-Mn-za-m' does the same.`,
	features: [
		"Same step for encoding and decoding",
		"Keeps capitals and small letters",
		"Leaves digits, signs and other scripts alone",
		"Any length of text",
		"Suits riddles, hints and spoilers",
	],
	howToUse: {
		name: "How to use ROT13",
		steps: [
			{ name: "Paste the text", text: "Plain or already encoded." },
			{ name: "Run it", text: "Press Show result." },
			{ name: "Read or copy", text: "Run the result once more to get back to the start." },
		],
	},
	faqs: [
		{ question: "Is ROT13 encryption?", answer: "Not in a useful sense. It has no key, so everybody can read it." },
		{ question: "Why 13?", answer: "It is half of 26, so the same step goes there and back." },
		{ question: "Does it work for Hindi?", answer: "No. Only the 26 letters of the Latin alphabet are moved." },
		{ question: "What is double ROT13?", answer: "A joke. It is the original text." },
	],
	seoDescription: "Encode and decode ROT13 in one step. Letters move 13 places, digits and signs stay. For puzzles, geocaching hints and spoilers.",
};

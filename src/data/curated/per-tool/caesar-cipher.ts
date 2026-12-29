import type { ManualToolContent } from "../../tool-manual-content";

// Every example below was run in the tool. The success rates in "How often the
// top line is right" were measured with this tool's own scoring code on 10,000
// random passages per length from each of three Project Gutenberg novels.
export const content: ManualToolContent = {
	whatItIs: `A Caesar cipher hides a message by moving every letter the same number of places along the alphabet: with a shift of 3, A becomes D, B becomes E, and X, Y and Z wrap round to A, B and C. To read it, move every letter back by the same number. This page does both, and if you have only the scrambled text it lists all 25 possible readings with the most English-looking one first.

## A worked example

The message on the page when it opens is "Meet me at the old library at noon." with a shift of 3.

- M is letter 13. Three places on is letter 16, P.
- e becomes h, and t becomes w.
- The y in "library" runs off the end: z, a, b. It becomes b.

The result is "Phhw ph dw wkh rog oleudub dw qrrq." The space, the full stop and the capital M all survive, because by default the tool shifts letters only. Press Swap and the cipher text moves into the input, the direction flips to Decode, and the original sentence comes back.

In arithmetic, number the letters from A = 0 to Z = 25. Encoding is (letter + shift) mod 26 and decoding is (letter − shift) mod 26. That is why -3 and 23 are the same key. The tool accepts any whole number and tells you what it wraps round to.

## Where the name comes from

Suetonius, in his life of Julius Caesar (section 56), says that confidential passages in Caesar's private letters were written so that D stood for A, and the other letters in the same way. That is a shift of 3, which is why 3 is still the usual first example.

## How to break one without the shift

There are only 25 shifts to try, so the simplest attack is to read all of them. The "Break it" list shows them and puts the likely answer on top by counting letters.

English uses letters unevenly: E is about 12.7% of ordinary text, T about 9.1%, Z under 0.1%. A Caesar shift moves those peaks sideways but does not flatten them. For each shift, the tool undoes the shift, counts the letters and adds up how far the counts are from English, using the chi-squared formula. Low means close.

Take "Pa dhz aol ilza vm aptlz, pa dhz aol dvyza vm aptlz, pa dhz aol hnl vm dpzkvt". Its commonest letter is A, ten times out of 58. Guess that A stands for E, the usual shortcut, and you get shift 22 and nonsense, because in this sentence T beats E. Scoring all the letters together gives shift 7 a chi-squared of 40.1 and the next best shift 159, and shift 7 reads "It was the best of times, it was the worst of times, it was the age of wisdom".

The bar chart shows the same thing. Change the shift and the bars slide along; at the right shift they roughly follow the short lines that mark typical English.

## How often the top line is right

Short messages do not contain enough letters for the counts to settle. We ran the scoring code from this page on random passages from Pride and Prejudice, Moby-Dick and The Adventures of Sherlock Holmes, with the spaces removed:

- 5 letters: the correct shift came first about 47% of the time.
- 10 letters: about 78%.
- 20 letters: 93% to 96%, depending on the book.
- 30 letters: 98% to 99%.
- 50 letters: over 99%.

Single words are worse than passages. "KHOOR ZRUOG" is HELLO WORLD at shift 3, yet the right answer ranks third. "slccd" is pizza at shift 3, and it ranks 24th of 25, because two Zs look nothing like English. For anything under about 20 letters, ignore the order and look for the line that is a word.

## Digits, other alphabets and tidy output

- Shift digits too: 0 to 9 move on a separate ring of ten. At shift 13 the letters move 13 but the digits move 3, so applying shift 13 twice restores letters and not digits. Use Decode for those.
- Alphabet: Spanish with Ñ, Greek, Russian and a 23-letter Latin alphabet without J, U and W are built in, or type your own in any order. Accented letters that are not in the alphabet stay as they are, and the tool names them. The English ranking switches off for alphabets other than A to Z.
- Remove, then group in fives: drops spaces and punctuation and writes the letters in blocks of five, so word lengths no longer give clues.

## It is not security

Anyone who suspects a Caesar shift can read your message in the time it takes to paste it here. Grouping the letters or using a custom alphabet in a known order does not change that. Use it for puzzles, escape rooms, geocaches and lessons about how ciphers fail. For text that must stay private, use the AES-256-GCM text encryption tool on this site.

To hide a spoiler or a punchline, the ROT13 tool is quicker. It is fixed at shift 13, half of 26, so the same step hides and reveals the text. Come here when the shift is something else, or when you do not know it.`,
	features: [
		"Encodes and decodes with any whole-number shift, including negative and very large ones, and shows what each wraps round to",
		"Lists all 25 readings of a cipher text at once, with a button to use any of them",
		"Ranks the readings by chi-squared distance from published English letter frequencies, and warns when the text is too short to trust the order",
		"Letter chart that lines up cipher letters with the plain letters they stand for as you move the shift",
		"Mapping table for the current shift, letter by letter",
		"Keeps capitals and punctuation, or strips everything else and groups the letters in fives",
		"English, Spanish, Greek, Russian, 23-letter Latin or a custom alphabet of 2 to 64 characters, with optional digit shifting",
	],
	howToUse: {
		name: "How to encode or decode a Caesar cipher",
		steps: [
			{ name: "Pick a direction", text: "Choose Encode a message or Decode a message at the top, then type or paste your text in the first box." },
			{ name: "Set the shift", text: "Move the slider or type a number in Shift. The line underneath says what happens to the letter A." },
			{ name: "No shift? Break it", text: "In Decode a message, press the Use shift button that appears with the best guess, or read down the Break it list and press Use beside the line that makes sense." },
			{ name: "Adjust the options", text: "Change the alphabet, turn on Shift digits too, or choose what happens to spaces and punctuation." },
			{ name: "Copy or check", text: "Press Copy result. Press Swap to send the result back through in the other direction and confirm it returns your text." },
		],
	},
	faqs: [
		{ question: "How do I decode a Caesar cipher without knowing the shift?", answer: "Paste it under Decode a message and look at the Break it list, which shows all 25 readings with the most English-like first. With fewer than about 20 letters the right one is often lower down, so scan for real words." },
		{ question: "What shift did Julius Caesar use?", answer: "Three. Suetonius wrote that D was put in place of A in Caesar's private letters, and the other letters changed to match." },
		{ question: "Is ROT13 the same as a Caesar cipher?", answer: "ROT13 is the Caesar cipher with a shift of 13. Because 13 is half of 26, doing it twice brings the text back, so encoding and decoding are the same step." },
		{ question: "Why are there 25 shifts and not 26?", answer: "Moving a letter 26 places brings it back to itself, and so does 0. That leaves 1 to 25 as shifts that change anything." },
		{ question: "What is the difference between a shift of 3 and a shift of -3?", answer: "They go opposite ways: 3 turns A into D, -3 turns A into X. On a 26-letter alphabet -3 is the same as 23, so if a message will not decode with 3, try 23." },
		{ question: "Can a Caesar cipher be made secure?", answer: "No. The key has only 25 useful values, and a longer message makes letter counting easier. Use modern encryption such as AES for anything that matters." },
		{ question: "Does the best match work for other languages?", answer: "Only by luck. The scores compare your text with English letter frequencies, so for French or Spanish text read the list yourself." },
	],
	seoDescription: "Encode or decode a Caesar cipher with any shift, or paste one you cannot read and see all 25 shifts ranked by English letter frequency.",
};

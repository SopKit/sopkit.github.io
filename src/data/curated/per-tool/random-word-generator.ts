import type { ManualToolContent } from "../../tool-manual-content";

// Written from RandomWordGeneratorTool.tsx and src/lib/random/words.ts. Counts come from tests/unit/random-word-generator.test.ts.
export const content: ManualToolContent = {
	whatItIs: `This page gives you random English words, eight to begin with and up to 100 in one list. You can ask for nouns, verbs or adjectives only, for a first letter, or for a certain length, and a new list appears as soon as you change a setting.

## What is in the list

There are 951 words: 409 nouns, 267 verbs and 275 adjectives. We picked them by hand, and all of them are everyday words. That is on purpose. A dictionary of 100,000 entries would mostly hand you words nobody at the table knows, and it would contain some you do not want in a classroom.

A small list also has limits, and the page shows them. The line above the words says how many match your filters. Nouns with five letters that start with s, for example, leave 14: salad, scarf, shark, sheep, shelf, shell, shirt, snail, snake, spoon, stone, storm, story and sword. No word in the list starts with x.

## Ways to use it

- Drawing and guessing games: ask for nouns. Verbs work better for charades.
- Writing practice: take three nouns and one adjective and write 200 words that use all four. Do not press the button until you like the words, since the awkward ones are the point.
- Spelling and vocabulary: set the length to 3 or 4 letters for beginners and to 9 or more for a challenge.
- Naming: put an adjective list next to a noun list and read across.
- Placeholder data: copy the words separated by commas into a test file.

## How the words are chosen

Each word that fits has the same chance, and a list never contains the same word twice. The page gets its random numbers from the Web Crypto API of your browser, and it skips values that would make the first words of the list more likely than the last. The next list is a fresh draw, so a word you just saw can come back.

## Not for passwords

Words from this page look like a passphrase, but the list is too short for that. Four words from 951 give about 40 bits. The Diceware method uses 7,776 words, and four of those give about 52. Use a password generator for anything you need to protect.`,
	features: [
		"951 familiar English words, sorted into nouns, verbs and adjectives",
		"Filters for the first letters and the number of letters",
		"1 to 100 words per list, with no word twice",
		"Shows how many words match before you draw again",
		"Lower case, capital first letter or all capitals",
		"Copy as lines or with commas, or download a text file",
	],
	howToUse: {
		name: "How to get random words",
		steps: [
			{ name: "Pick the kind", text: "Under Kind of word, choose any word, nouns, verbs or adjectives." },
			{ name: "Narrow it down", text: "Type one or more letters in Starts with, or choose a Word length. Both are optional." },
			{ name: "Draw again", text: "Press New words for another list with the same settings." },
			{ name: "Take them along", text: "Choose lines or commas under Copy as, then copy or download the list." },
		],
	},
	faqs: [
		{ question: "Why do I get fewer words than I asked for?", answer: "Your filters leave fewer words than that. The page then shows every word that fits and says so." },
		{ question: "Can I get five-letter words for a word game?", answer: "Yes, choose 5 letters under Word length. The list has 250 of them, far fewer than the answer list of a game like Wordle." },
		{ question: "Are there words in other languages?", answer: "No, only English." },
		{ question: "Is it safe for children?", answer: "We chose common words and left out swear words, drugs and sexual terms. Read a list first if you teach very young children." },
		{ question: "Can a word be both a noun and a verb?", answer: "In English, yes, for example a drink and to drink. Here each word is listed once, under the use we thought of first." },
	],
	seoDescription: "Get up to 100 random English words. Choose nouns, verbs or adjectives, a first letter and a word length from a hand-picked list of 951 everyday words.",
};

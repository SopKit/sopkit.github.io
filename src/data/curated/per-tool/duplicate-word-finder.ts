import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/text-lines-engine.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Two kinds of repetition are easy to miss in your own writing: the same word typed twice in a row, and a word you lean on too often. This page reports both, in two separate lists.

## Doubled words

"The report covers the the first quarter" is hard to spot by reading, above all when the first copy sits at the end of one line and the second at the start of the next. The sample text has one of each. The first list finds them and gives the line number and the words around it:

- Line 1: "the the" in "The report covers the the first quarter. Sales…"
- Line 1: "team team" in "…quarter because the team team focused on repeat…"

Capitals make no difference, so "The the" is caught too. Two copies with a full stop or comma between them are not reported, since "We knew that. That was enough" is fine. Some doubles are correct English: "she had had enough", "I know that that is true", "bye bye". The tool shows them and leaves the decision to you. It never edits your text.

## Words you use often

The second list counts every word and shows those used at least twice, most frequent first. For the sample it reads first, quarter, team, repeat and orders, each × 2. Words such as the, and, of and is are left out at the start, because in any text they come out on top; switch that off and "the × 5" leads the list. The skipped words are English only, so for another language the full count is shown.

For an essay of a few pages, raise the minimum to 5 or more. What is left is a short list of words worth a second look: often a favourite adverb, or a term that a pronoun could replace.

## What is counted as one word

- Different forms are separate: order and orders are two entries.
- "Don't" is one word, with a straight or a curly apostrophe. A hyphenated word such as well-known counts as two.
- Hindi, Arabic and other scripts with vowel signs are counted by the complete word. Chinese, Japanese and Thai are written without spaces, so whole phrases are treated as one word and the counts are of little use there.

To catch repeated wording, such as the same half sentence in two paragraphs, use the repeated phrase finder. If you want the count of every word, including those used once, use the word frequency counter.`,
	features: [
		"Finds words typed twice in a row, also across a line break",
		"Gives the line number and the surrounding words for each double",
		"Lists words used at least as often as you choose",
		"Can leave out common English words such as the, and, of",
		"Ignores capital letters when comparing",
		"Reads accented letters, Hindi and Arabic correctly",
	],
	howToUse: {
		name: "How to find duplicate words in a text",
		steps: [
			{ name: "Paste your text", text: "Put your essay, article or email into Your text." },
			{ name: "Set the minimum", text: "Enter how often a word must occur to be listed. Start with 2 for a paragraph and 5 for several pages." },
			{ name: "Run it", text: "Press Find duplicate words." },
			{ name: "Fix the doubles first", text: "Search your document for each phrase under Doubled words, then look through the frequent words." },
		],
	},
	faqs: [
		{ question: "Does it delete the duplicate words?", answer: "No. Some doubles are correct, as in \"had had\", so it only shows where they are." },
		{ question: "Does Microsoft Word find repeated words?", answer: "Word's spelling checker marks a word typed twice in a row. It does not list the words you use most often." },
		{ question: "How often is too often?", answer: "There is no fixed number. A technical term may appear in every paragraph for good reason, while an unusual adjective stands out the second time." },
		{ question: "Why is \"the\" missing from the list?", answer: "Common English words are left out by default. Turn off the switch above the button to include them." },
		{ question: "Can I use it to clean a list with repeated lines?", answer: "No, this one looks at words. For repeated lines use Remove Duplicate Lines." },
	],
	seoDescription: "Find words typed twice in a row, like \"the the\", with line numbers, and see which words you repeat most. Common English words can be hidden.",
};

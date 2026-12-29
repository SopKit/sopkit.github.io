import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Count the sentences in a text and see how long each one is. The list shows which are too long, and that is the quickest way to make a text easier to read.

## How sentences are found

A sentence ends with a full stop, a question mark or an exclamation mark, or with ।, the danda of Hindi and other Indian languages. The tool knows common abbreviations. "Dr. Rao arrives at 9 a.m. on Monday." is one sentence with 8 words, and 3.5 does not end one either.

A heading without a full stop counts as a sentence of its own if an empty line follows.

## How long is good?

The average in English newspapers is around 20 words. For instructions, mails and web pages, 15 is a good aim. Look at the longest ones: from 30 words on, most readers go back to the beginning. Often a sentence can simply be cut at "and" or "which".

Do not make all of them the same length. Short ones wake the reader up. Longer ones explain.

## Reading ease

From 30 words on, the Flesch Reading Ease is shown for English. 60 to 70 is plain language, below 30 is hard. The formula looks only at the length of sentences and words, so it does not notice whether a text makes sense. It is not valid for other languages.

For homework that asks for "five sentences", the count is all you need. Switch the list off in that case.`,
	features: [
		"Counts sentences and words",
		"Length of each sentence in a list",
		"Average, shortest and longest",
		"Knows abbreviations and decimal numbers",
		"Works with Hindi and other scripts",
	],
	howToUse: {
		name: "How to count sentences",
		steps: [
			{ name: "Paste the text", text: "Any length works." },
			{ name: "Choose the list", text: "Leave it on to see each sentence with its length." },
			{ name: "Press Count sentences", text: "The figures come first, the sentences below." },
			{ name: "Shorten", text: "Start with the longest one." },
		],
	},
	faqs: [
		{ question: "Is a title counted?", answer: "Yes, if it stands alone." },
		{ question: "Do quotation marks matter?", answer: "No. \"Yes!\" he said. is one sentence." },
		{ question: "Does a semicolon end a sentence?", answer: "No." },
		{ question: "How many sentences does a paragraph need?", answer: "There is no rule. Three to five are common in school essays, one or two on the web." },
	],
	seoDescription: "Count the sentences of a text and see the length of each. Average, shortest and longest sentence, reading ease for English, Hindi supported.",
};

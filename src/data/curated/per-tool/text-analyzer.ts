import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Count the words, sentences, paragraphs and lines of a text, see how long it takes to read and which words come up most often. One press gives the whole picture of a draft.

## The numbers

For the short sample the result is 19 words, 12 of them different, 3 sentences, 3 paragraphs and 101 characters. Reading time is based on 238 words a minute, the average for silent reading of English in a large review of studies from 2019. Speaking time uses 130 words a minute, a calm pace for a talk.

## What to look at in a draft

Words per sentence. Around 15 to 20 is easy to follow in English. A higher average is no fault by itself, but look at Longest sentence, which the tool shows in full. It is often the one that needs a full stop in the middle.

Most used words. With Leave common English words out of the list, words such as the and of are hidden, and the subject of the text should be at the top. If a filler like "really" or "basically" is there, you have found something to cut.

Different words compared with all words. In a short text the share is always high, so compare only texts of similar length.

## How it counts

A word is a run of letters or digits. "Mother-in-law" is one word, and so is "don't". Abbreviations such as Dr. or e.g. do not end a sentence. Text in Hindi and other scripts is counted as well. For Chinese, Japanese and Thai, which use no spaces, the browser's dictionary finds the words, so numbers can differ from those of another program. The list of most used words needs spaces and is of little use for these three.`,
	features: [
		"Words, different words, characters, sentences, paragraphs and lines",
		"Reading and speaking time with the speed stated",
		"Most used words with their share",
		"Shows the longest sentence",
		"Works with Indian scripts, Chinese and Japanese",
	],
	howToUse: {
		name: "How to analyse a text",
		steps: [
			{ name: "Paste the text", text: "Put the whole draft into Text." },
			{ name: "Choose the word list", text: "Keep common words out to see the subject of the text." },
			{ name: "Press Analyse text", text: "Counts, words and the longest sentence appear." },
			{ name: "Work on it", text: "Shorten the longest sentence, change repeated words and run it again." },
		],
	},
	faqs: [
		{ question: "How many words is a five-minute speech?", answer: "About 650 at a calm 130 words a minute." },
		{ question: "Why does Word show another count?", answer: "Programs differ about hyphens, dashes and numbers. A difference of one or two percent is normal." },
		{ question: "Does it check grammar?", answer: "No. It counts only." },
		{ question: "Is there a limit?", answer: "No fixed one. A book of 100,000 words takes a moment longer." },
	],
	seoDescription: "Analyse a text: words, sentences, paragraphs, characters, reading and speaking time, most used words and the longest sentence. For any language.",
};

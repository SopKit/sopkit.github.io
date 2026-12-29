import type { ManualToolContent } from "../../tool-manual-content";

// The sample counts were read off the running tool and checked by hand.
export const content: ManualToolContent = {
	whatItIs: `Paste or type your text and this word counter shows words, characters with and without spaces, sentences, paragraphs and lines, plus how long the text takes to read and to say aloud. The numbers change while you write, and the text stays in the page: it is not saved or sent.

## What counts as a word

A word is a run of characters between spaces that holds at least one letter or digit. In practice:

- "well-known" and "state-of-the-art" are one word each.
- "9", "3.14" and "p.m." are words.
- A dash standing alone between spaces is not.
- A long dash with no spaces around it separates words, so "home—finally" is two.
- Chinese, Japanese and Thai are written without spaces, so there the browser's own word list finds the words.

Other programs draw these lines a little differently. If a limit is strict, check the final figure in the program your reader will use.

## The sample, counted by hand

Press Try a sample. It is a short story in two paragraphs, and the tool reports 51 words, 264 characters, 214 without spaces, 5 sentences and 2 paragraphs. The five sentences are the interesting part. The text has "9 p.m." and "Dr. Rao" in it, and counting every full stop would give a higher number. The tool knows common abbreviations, initials, decimals and web addresses, and it treats a line break as the end of a heading or list item.

## Paragraphs

People end paragraphs in two ways: one press of Enter, or two. With Every line break selected, each line that has text on it is a paragraph and empty lines are ignored, so both habits give the right total. Choose An empty line for text copied from a PDF or an old e-mail, where every line on the page ends in a break.

## Reading and speaking time

Reading time divides the word count by 238 words a minute. That is the average for adults reading English non-fiction silently in Marc Brysbaert's 2019 review of 190 studies. The same review found 260 for fiction and 183 for reading aloud.

Speaking time starts at 130 words a minute. That is our own setting for an unhurried talk with pauses, not a measured standard. To find yours, time yourself reading 130 words and change the number.

At these two speeds:

- 500 words take 2 min 7 s to read and 3 min 51 s to say.
- 1,000 words take 4 min 13 s to read and 7 min 42 s to say.
- 1,500 words take 6 min 19 s to read and 11 min 33 s to say.

Slides, demonstrations and questions are not in the figure.

## Limits

Only text you paste is counted. For a PDF, use the PDF word counter on this site. Footnotes, captions and headers are included if you paste them, which many essay rules do not want, so delete them first.`,
	features: [
		"Words, characters with spaces, characters without spaces, sentences, paragraphs and lines in one view",
		"Reading time and speaking time, each with a speed you can set from 20 to 1,500 words a minute",
		"Sentence count that is not fooled by Dr., p.m., initials, decimals or web addresses",
		"Two ways to count paragraphs: every line break, or only an empty line",
		"An emoji or accented letter counts as one character",
		"Copy counts puts all eight figures on the clipboard as plain text",
	],
	howToUse: {
		name: "How to count words, paragraphs and reading time",
		steps: [
			{ name: "Add your text", text: "Type in Your text or paste into it. The Counts panel updates as you go." },
			{ name: "Check the paragraph rule", text: "If the paragraph total looks too high, change A new paragraph starts after to An empty line." },
			{ name: "Set your speed", text: "Under Time, change Reading, words a minute or Speaking, words a minute to match your own pace." },
			{ name: "Take the numbers with you", text: "Press Copy counts to copy the full list, or Clear to start again." },
		],
	},
	faqs: [
		{ question: "How long does it take to read 1,000 words?", answer: "About 4 minutes 13 seconds at 238 words a minute, the average silent reading speed for English non-fiction. At 200 words a minute it takes 5 minutes." },
		{ question: "How many words is a 5 minute speech?", answer: "At 130 words a minute it is 650 words. Slow speakers need nearer 500, so time one page of your own script before you trust the figure." },
		{ question: "Do spaces count as characters?", answer: "Usually yes, so the tool shows both totals. If a form only says characters, use the figure with spaces." },
		{ question: "Does a hyphenated word count as one word or two?", answer: "One here. If your rules count each half, add one for every hyphen." },
		{ question: "Why is my word count different in another program?", answer: "Programs disagree about dashes, slashes, web addresses and text in footnotes. The gap is normally a handful of words." },
		{ question: "Are line breaks included in the character count?", answer: "Yes, each line break is one character in the total with spaces, as in most web forms. It is left out of the total without spaces." },
	],
	seoDescription: "Count words, characters, sentences and paragraphs as you type, and see reading and speaking time at a speed you set. Nothing you paste is saved.",
};

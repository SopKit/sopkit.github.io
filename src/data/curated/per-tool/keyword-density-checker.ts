import type { ManualToolContent } from "../../tool-manual-content";

// Written from KeywordDensityChecker.tsx and lib/seo-tools/keyword-density.ts.
// Sources: developers.google.com/search/docs/fundamentals/seo-starter-guide and /essentials/spam-policies
export const content: ManualToolContent = {
	whatItIs: `Paste a text, type a word or phrase, and see how many times it appears and what share of the words that is. Below the figure is a ranking of the words and the two- and three-word phrases you use most.

## How the percentage is worked out

Density is the number of times the phrase appears, divided by the total number of words, times 100. The sample is a 69-word note on making filter coffee:

- "coffee" appears 4 times. 4 divided by 69 is 5.80%.
- "filter coffee" appears 2 times. 2 divided by 69 is 2.90%.

A phrase counts once each time it appears, whatever its length. A tool that counts both of its words would report 5.80% for "filter coffee", so compare figures only when they come from the same tool.

## What percentage should you aim for?

None. Google publishes no target density, and no figure you read elsewhere comes from it. What Google does describe is the opposite problem. Repeating a phrase until the text sounds unnatural is keyword stuffing, and that is against its spam policies. Its starter guide adds that people search with different words for the same thing and that its systems can match a page to searches that never use your exact wording.

So a density of 1% is not better than 0.5%. The number is useful for noticing something, not for hitting something.

## What it is good for

- Spotting a tic. A word such as "really" or "solution" near the top of the list usually surprises its author.
- Seeing the subject. If the five most used words do not tell a stranger what the page is about, the text may have drifted.
- Checking a brief. Some clients and editors still ask for a phrase a set number of times, and here is the count.
- Comparing a draft with an older page that covers the same ground, to see how the wording differs.

Look at the two-word list first. Single words are often too general to mean much, while a repeated pair shows a real habit.

## What counts as a match

Only the exact words, in the same order, with capitals ignored. "cat" is not found inside "catalogue", and "cats" is a different word from "cat". Hyphens separate words, so "low-cost" matches "low cost". A phrase never runs across a full stop: "I sell filter. Coffee is extra." holds no "filter coffee".

Hindi and other Indian languages are counted with their vowel signs intact. For Chinese, Japanese and Thai, which are written without spaces, the browser's own dictionary splits the words. The list of common words that can be hidden is English only.

Paste the article alone. If you copy a whole web page, the menu, footer and cookie notice are counted too and push the percentage down.`,
	features: [
		"Counts single words and whole phrases",
		"Ranks the most used words, pairs and triples with counts and percentages",
		"Hides common English words such as the and of when you ask",
		"Shows how early the phrase first appears",
		"Keeps phrases inside one sentence",
		"Handles long texts and scripts without spaces",
	],
	howToUse: {
		name: "How to check keyword density",
		steps: [
			{ name: "Paste the text", text: "Replace the sample in Your text with the article, without menus and footers." },
			{ name: "Name the phrase", text: "Type it in Keyword or phrase to count. Leave the box empty if you only want the ranking." },
			{ name: "Read the result", text: "The percentage, the count and the position of the first use appear under Result." },
			{ name: "Look for habits", text: "Under Most used, switch between 1 word, 2 words and 3 words." },
		],
	},
	faqs: [
		{ question: "What is a good keyword density?", answer: "Google has never named one. Write for the reader, and use the count to catch a phrase that appears so often it sounds forced." },
		{ question: "Is keyword density a ranking factor?", answer: "Google has never published it as one, and it says its systems understand pages that do not use the exact search words. Stuffing a page with a phrase can lead to a lower rank." },
		{ question: "Why does my phrase show 0%?", answer: "Only an exact match counts. Check the plural, the spelling and the word order, and that no full stop falls inside the phrase." },
		{ question: "Why do two density tools give different numbers?", answer: "They split words differently, drop common words from the total, or count every word of a phrase. This page keeps all words in the total and counts a phrase once." },
		{ question: "Is my draft sent anywhere?", answer: "No. The counting happens in the page, and the text is gone when you close the tab." },
	],
	seoDescription: "Count how often a word or phrase appears in your text and its share of all words, with the most used pairs and triples. No target score, because none exists.",
};

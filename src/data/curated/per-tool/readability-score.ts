import type { ManualToolContent } from "../../tool-manual-content";

// Formulas checked against published samples in tests/unit/readability-score.test.ts.
// The syllable accuracy figure is this tool's own rule set run over the CMU
// Pronouncing Dictionary (words made of letters only).
export const content: ManualToolContent = {
	whatItIs: `This readability checker scores English text with four published formulas: Flesch Reading Ease, Flesch-Kincaid Grade Level, Gunning Fog and Coleman-Liau. Under the scores it shows your longest sentences and your long words, which are the two things that move them.

## The four scores

- Flesch Reading Ease = 206.835 − 1.015 × (words ÷ sentences) − 84.6 × (syllables ÷ words). Higher is easier. Text between 60 and 70 is usually called plain English.
- Flesch-Kincaid Grade = 0.39 × (words ÷ sentences) + 11.8 × (syllables ÷ words) − 15.59. It answers in US school years, so 8 means about age 13 to 14.
- Gunning Fog = 0.4 × (words ÷ sentences + percentage of hard words). A hard word has three or more syllables. Names, hyphenated words and words that only get there through -ed, -es or -ing are left out.
- Coleman-Liau = 0.0588 × letters per 100 words − 0.296 × sentences per 100 words − 15.8. It counts letters and no syllables, so it often disagrees with the others.

## Check it with a known sentence

"The Australian platypus is seemingly a hybrid of a mammal and reptilian creature" is a standard test sentence, with 13 words and 24 syllables. The published answers are 37.5 for Reading Ease and 11.3 for the grade. Paste it here and you get the same two numbers. "The cat sat on the mat" gives 116.1, which shows that the scale does not stop at 100.

## Before and after

"The committee reached a decision regarding the implementation of the new parking regulations" has 13 words and scores 17.9 on Reading Ease, with a grade of 14. Rewritten as "The committee decided how to run the new parking rules", it has 10 words, scores 69.8 and drops to grade 6. Most of the gain comes from turning "reached a decision" and "implementation" back into verbs.

## How far to trust the numbers

Syllables are estimated from spelling, since the tool carries no dictionary. We ran its rules over the CMU Pronouncing Dictionary and they gave an accepted syllable count for about 92% of the words. The misses are mostly names and are usually off by one, so on a page of prose they matter little, and on one sentence they can.

Length matters too. Rudolf Flesch worked with samples of 100 words, and the tool tells you when there are fewer.

The formulas know nothing about meaning. "The quark spins up" scores as easy. Lists without full stops are measured line by line, and headings count as short sentences, so paste running text for a fair result. They were built for English: other languages in Latin letters produce numbers that mean nothing.

## Using the result

Look at Longest sentences first and split anything over about 25 words. Then read through the long words and swap the ones that have a short equal. Leave technical terms your readers need. A score is a smoke alarm, not a target.`,
	features: [
		"Flesch Reading Ease, Flesch-Kincaid Grade, Gunning Fog and Coleman-Liau side by side, updated as you type",
		"Each score explained as a difficulty band or a US school grade",
		"The three longest sentences with their word counts",
		"A list of words with three or more syllables and how often you used each",
		"Abbreviations such as Dr. and a.m. are not counted as the end of a sentence",
		"Notes when a text is too short for a steady score, and refuses text that is not in Latin letters",
	],
	howToUse: {
		name: "How to check the readability of a text",
		steps: [
			{ name: "Paste your text", text: "Put at least 100 words in English text to check. Leave out menus, tables and captions." },
			{ name: "Read the Scores", text: "Start with Flesch Reading Ease for the overall picture, then compare the three grade levels." },
			{ name: "Fix what stands out", text: "Under What to look at first, shorten the longest sentences and replace long words that have a plain equal." },
			{ name: "Compare", text: "Edit in the same box. The scores change with every word, so you can see what helped." },
		],
	},
	faqs: [
		{ question: "What is a good Flesch Reading Ease score?", answer: "For the general public, 60 or higher. Scores from 60 to 70 match about 8th to 9th grade in the US; legal and academic writing often falls below 30." },
		{ question: "Why do the four formulas give different grades?", answer: "They measure different things. Three use syllables and one uses letters, and Gunning Fog counts only long words. Differences of two or three grades are normal." },
		{ question: "Can a grade level be negative?", answer: "Yes. Very short sentences of one-syllable words push Flesch-Kincaid below zero, because the formula was fitted to school texts." },
		{ question: "Is the readability score a Google ranking factor?", answer: "Google's list of ranking systems does not mention readability scores. Treat the number as a check on whether readers can follow you." },
		{ question: "Does it work for Hindi, Spanish or French?", answer: "No. The constants come from English. Hindi text is refused, and Spanish or French gets a number that should be ignored." },
	],
	seoDescription: "Paste English text to get Flesch Reading Ease, Flesch-Kincaid, Gunning Fog and Coleman-Liau scores, plus your longest sentences and hardest words.",
};

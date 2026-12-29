import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste an article, a transcript or a page of survey answers and get a table of how often each word occurs, with the most frequent first. It also counts phrases of two or three words, which often say more about a text than single words do.

## Example

"Green tea is tea. Black tea is stronger than green tea, and it's cheaper." has 14 words. With the small words hidden, the table reads:

- tea: 4
- green: 2
- black, cheaper, stronger: 1 each

Set Count to phrases of two words and green tea leads with 2. Phrases never cross the end of a sentence, so "tea. Black" is not counted as one.

## What counts as a word

A run of letters or digits, with apostrophes and hyphens inside it kept: it's and well-known are one word each. Capitals make no difference unless you switch on Keep Tea and tea apart, which helps with names. Words in Hindi, Arabic, Russian and other alphabets are recognised, vowel signs included. Chinese and Japanese are written without spaces, and there the split depends on the browser.

Forms of a word are counted separately. Run, runs and running are three rows, because joining them needs a dictionary for every language and makes its own mistakes.

## The little words

In almost any English text the top places belong to the, and, of and to. Switch on Hide the, and, of and similar to get past them. The list is for English. For other languages, or for words you are tired of seeing, type them into Words to leave out.

Hidden words still count towards the total, so the percentages stay honest: 60% means 60% of everything you pasted.

## Uses

- Finding words you lean on too much in an essay. Anything apart from the usual glue words in the top five deserves a look.
- Reading open answers from a questionnaire. Two-word phrases such as long queue or late delivery name the topics.
- Preparing vocabulary lists from a chapter.
- Checking a web page for repetition. There is no ideal keyword density, and writing towards a percentage makes a text worse.

The table can be copied into a spreadsheet or saved as CSV.`,
	features: [
		"Counts single words and phrases of two or three words",
		"Hides common English words, numbers, and any words you list",
		"Shows count and share of all words for each row",
		"Works with Hindi and other scripts, not just the Latin alphabet",
		"Minimum count to cut off the long tail",
		"Table as CSV or for the clipboard",
	],
	howToUse: {
		name: "How to count word frequency",
		steps: [
			{ name: "Add your text", text: "Paste it into Text to count, or open a text file." },
			{ name: "Choose what to count", text: "Set Count to single words or to phrases, and Show from to hide rows that occur only once." },
			{ name: "Clear away the noise", text: "Use Hide the, and, of and similar, and add your own terms under Words to leave out." },
			{ name: "Export", text: "Copy table keeps the columns when you paste into Excel or Google Sheets. Download .csv saves a file." },
		],
	},
	faqs: [
		{ question: "How do I find the most used word in a text?", answer: "Paste the text. The first row of the table is the most used word. Hide the common words if that row is the or and." },
		{ question: "Can I count one particular word?", answer: "Yes, look for it in the table, or use your browser's page search. To count a phrase of any length, a find and replace tool that reports the number of matches is quicker." },
		{ question: "Does it work with a PDF?", answer: "Not directly. Extract the text of the PDF first and paste it here. Headers and page numbers will be counted too unless you remove them." },
		{ question: "Are singular and plural counted together?", answer: "No. Book and books are separate rows, so add them up if you need one figure." },
		{ question: "What is a good keyword density for SEO?", answer: "Search engines publish no such figure. Use the table to notice repetition, not to reach a target." },
	],
	seoDescription: "Count how often each word or phrase occurs in a text. Hide common words, set a minimum count, and copy the table or save it as CSV.",
};

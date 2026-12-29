import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/text-lines-engine.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste a draft and see every group of words that turns up more than once, with the number of times it was used. It is for the kind of repetition a spelling checker accepts and a reader notices: the same opening twice on one page, or a sentence copied into a second section and forgotten.

## Example

The sample says: "At the end of the day, customers want fast delivery. Our plan is simple: customers want fast delivery, so we ship daily. At the end of the day, speed wins." With the starting value of three words the result is two lines:

- at the end of the day × 2
- customers want fast delivery × 2

## Why the list is short

A six-word phrase contains four overlapping three-word phrases. Many counters list all of them, so one repeated sentence floods the result. Here a shorter phrase is dropped when a longer one contains it just as often. It comes back when it is also used elsewhere: if "the full price" appears twice and "the full terms" twice, then "the full" is listed too, with four.

That is why the number you enter is the shortest phrase to report, not the exact length. Phrases of up to 40 words are found in one run.

## Where a phrase ends

Matching stops at a full stop, question mark, exclamation mark, colon, semicolon or empty line, so the end of one sentence is never glued to the start of the next. A comma or a single line break does not stop it. Capital letters and punctuation inside the phrase are ignored in the comparison, and the list is shown in small letters.

## Choosing the numbers

- Three words suits an article or essay.
- Two words brings up terms such as "customer service", along with a lot of "of the" and "in a".
- Five or six words on a long document finds copied passages and little else.

For a thesis or a manual, raise Used at least this many times to three or four to see habits instead of coincidences.

The comparison is word for word. "Customers want fast delivery" and "customers want faster delivery" are different, and a reworded sentence is not detected. This is not a plagiarism checker either, because it only looks inside the text you paste. For repeated single words, use the duplicate word finder.`,
	features: [
		"Finds repeated phrases of 2 to 40 words in one run",
		"Shows the longest form once instead of every overlapping piece",
		"Never joins the end of one sentence to the start of the next",
		"Adjustable shortest length and minimum number of uses",
		"Sorted by how often each phrase is used, longer phrases first in a tie",
		"Works with any language that puts spaces between words",
	],
	howToUse: {
		name: "How to find repeated phrases",
		steps: [
			{ name: "Paste the draft", text: "Replace the sample in Your text with your own writing." },
			{ name: "Set the shortest phrase", text: "Keep 3 for normal prose. Go to 5 or more if you are looking for copied passages." },
			{ name: "Run the search", text: "Press Find repeated phrases and read the list from the top." },
			{ name: "Locate each one", text: "Search for the phrase in your own document to see where it is used, and reword or cut one of the copies." },
		],
	},
	faqs: [
		{ question: "Does it find similar sentences that are not identical?", answer: "No. The words must be the same and in the same order; only capitals and punctuation are ignored." },
		{ question: "Can I check for plagiarism with it?", answer: "No. It compares your text only with itself, not with the web or other documents." },
		{ question: "Why does a phrase show up that I use in a heading and in the text?", answer: "Headings are part of the text you paste, so they are counted. Leave them out if they get in the way." },
		{ question: "What is the longest text it can handle?", answer: "In our test a text of 1.7 MB, far longer than a novel, showed its phrases about two seconds after the button was pressed." },
		{ question: "Does it count overlapping uses?", answer: "Yes. Every position in the text where the phrase starts is counted once." },
	],
	seoDescription: "Find phrases you used more than once in a draft, from 2 to 40 words long. Shows the longest repeated wording once, with a count for each.",
};

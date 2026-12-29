import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write a heading the way AP, APA, Chicago or MLA want it. Paste titles, one on each line, choose the style, and the small words that belong in lower case are left small.

## Four styles, one title

The rules agree on most words and differ on prepositions. Take "a walk through the park with my mother-in-law":

- AP and APA: A Walk Through the Park With My Mother-in-Law
- Chicago: A Walk Through the Park with My Mother-in-Law
- MLA: A Walk through the Park with My Mother-in-Law
- Every word: A Walk Through The Park With My Mother-In-Law

AP and APA capitalise every word of four letters or more, so With and Through get a capital. Chicago keeps short prepositions small, but its latest edition capitalises those of five letters or more. MLA keeps every preposition small, however long it is.

All four capitalise the first and the last word. All four keep a, an, the, and, but and or small in the middle.

## Which one to use

News sites and most blogs in the United States follow AP. Psychology and education papers follow APA, which uses title case for headings and the names of journals but sentence case for article titles in the reference list. Literature papers follow MLA. Many books follow Chicago. British newspapers mostly use sentence case, and for that there is a separate converter.

## Words the tool cannot judge

Some words are a preposition in one sentence and part of a verb in the next. In "Turning Up the Heat" the word Up belongs to the verb and has a capital. In "Up" as a preposition it would be small in MLA. A program without grammar cannot always see this, so read the result once.

Names with their own spelling are kept when you typed them with inner capitals: iPhone, eBay and NASA stay as they are. If the whole title was typed in capitals, that hint is lost, and an abbreviation has to be put back by hand.`,
	features: [
		"AP, APA, Chicago and MLA rules plus a simple capital for every word",
		"Several titles at once, one on each line",
		"First and last word always get a capital",
		"Hyphenated words such as mother-in-law follow the chosen style",
		"Keeps iPhone, eBay and NASA as you typed them",
	],
	howToUse: {
		name: "How to put a title into title case",
		steps: [
			{ name: "Paste the titles", text: "Enter them under Titles, one per line." },
			{ name: "Pick a style", text: "Choose AP, APA, Chicago, MLA or Every word." },
			{ name: "Read it once", text: "Look at up, in, on and off, which can belong to a verb." },
			{ name: "Copy", text: "Press Copy result." },
		],
	},
	faqs: [
		{ question: "Is \"is\" capitalised in a title?", answer: "Yes, in all four styles. It is short, but it is a verb." },
		{ question: "Are \"with\" and \"from\" capitalised?", answer: "In AP and APA yes, because they have four letters. In Chicago and MLA they stay small." },
		{ question: "What is the difference between title case and sentence case?", answer: "Sentence case has a capital only for the first word and for names, like a normal sentence." },
		{ question: "Which style does Google prefer?", answer: "None. Search engines do not rank a title by its capitals. Choose one style and use it on the whole site." },
		{ question: "Does it work for languages other than English?", answer: "The rules are English. French, Spanish and Hindi titles do not follow them, so use sentence case there." },
	],
	seoDescription: "Capitalise titles by AP, APA, Chicago or MLA rules, several at once. Shows small words such as with and through the way each style guide wants them.",
};

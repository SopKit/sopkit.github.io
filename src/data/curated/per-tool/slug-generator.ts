import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a title into the last part of a web address. "10 Tips for Better Sleep (2026 Update)" becomes 10-tips-for-better-sleep-2026-update. Several titles, one on each line, give a list of slugs.

## What happens to each character

Letters become small, words are joined with a hyphen and everything else is dropped. Accents are written without the mark: "Crème Brûlée: A Beginner's Guide" gives creme-brulee-a-beginners-guide. Letters of other scripts are written in Latin letters, so "दिल्ली की गलियाँ" becomes dilli-ki-galiyan. Two signs carry meaning in names and are spelled out: "C++ vs C#" gives cpp-vs-c-sharp.

German has its own custom. With German umlauts as two letters, Müller turns into mueller and not muller.

## Keeping the original script

Switch off Only letters a to z and Hindi, Arabic or Greek words stay in their script. Browsers show such addresses correctly, and Google can read them. When copied into a message, though, they often turn into a long row of percent codes. For links that people share, Latin letters are easier.

## How long should a slug be?

There is no ranking rule about length. Short addresses are easier to read and are not cut off in emails. Longest slug ends the text at a whole word, never in the middle of one. Leave out a, the, of and similar shortens it further: the first example becomes 10-tips-better-sleep-2026-update.

Leave years and numbers out if the page will be updated. A slug with 2026 in it looks old in 2027, and changing it later needs a redirect.

## Before you change an existing address

Every old link, bookmark and search result points to the old slug. If a page is already online, keep its address or set up a permanent redirect (status 301) from the old one. This tool makes the text only. It does not know which slugs your site already uses, so check for doubles in your list.`,
	features: [
		"One title or a whole list, one on each line",
		"Accents, German umlauts and Indian scripts written in Latin letters",
		"Hyphen or another sign between the words",
		"Length limit that ends at a whole word",
		"Can leave out small words such as a, the and of",
		"Copies a single slug or the full list",
	],
	howToUse: {
		name: "How to make a slug",
		steps: [
			{ name: "Paste the titles", text: "Enter them under Titles, one on each line." },
			{ name: "Choose the sign", text: "Set Between words. A hyphen is the usual choice for web addresses." },
			{ name: "Shorten if needed", text: "Set Longest slug, or leave out small words." },
			{ name: "Copy", text: "Use Copy slug beside one line or Copy all for the list." },
		],
	},
	faqs: [
		{ question: "Should I use hyphens or underscores?", answer: "Hyphens. Google recommends them for addresses, because it reads an underscore as part of the word." },
		{ question: "Are capital letters a problem?", answer: "They can be. On many servers /Page and /page are different addresses, so small letters avoid doubles." },
		{ question: "Is a slug the same as a URL?", answer: "No. The slug is the readable last part of the URL, after the last slash." },
		{ question: "What happens to emoji?", answer: "They are dropped, because they turn into long codes in an address." },
	],
	seoDescription: "Make clean URL slugs from titles, one or many at a time. Handles accents, umlauts and Hindi, C++ and C#, a length limit and small words.",
};

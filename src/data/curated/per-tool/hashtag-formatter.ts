import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste words, phrases or an old set of hashtags, and get a clean list with one # each, no spaces inside, no repeats and capitals that make the words readable. It formats what you give it. It does not suggest popular tags, because a page that runs only in your browser cannot know what is popular today.

## What happens to each phrase

A hashtag ends at the first space or sign that is not a letter, a digit or an underscore. That is why "home baking" typed after a # links only to "home". The tool joins the phrase into one piece.

From the list "open source, WebDev, #browser, हिन्दी साहित्य" it makes #OpenSource #WebDev #Browser #हिन्दीसाहित्य. Some other cases we tried:

- "web-dev" becomes #WebDev
- "São Paulo" becomes #SãoPaulo, with the accent kept
- "iPhone tips" becomes #iPhoneTips, with the small i kept
- "c++" becomes #C, because plus signs cannot be part of a hashtag. Write "cpp" instead.
- "24/7" and "123" are left out, because a tag needs at least one letter, and the page lists them so you notice

## Capital letters are for readers

#OpenSource and #opensource lead to the same page, so search does not care. People do. A screen reader can pronounce the words one by one when each starts with a capital, and nobody misreads where one ends and the next begins. Choose the small version only when a brand writes its tag that way.

## How many to use

Instagram has taken five in a post or reel since December 2025, and YouTube shows at most three beside a title. On X each tag costs characters from the 280. A set of thirty saved in your notes is out of date, so cut it down here to the few that describe the post in front of you, and vary them from one post to the next.

## Fitting the box you paste into

Choose Spaces for a caption, Line breaks for a planning sheet, and Commas for scheduling apps. Some of those apps add the # themselves. For them, tick Leave out the # sign, or you end up with ##coffee.

Separate phrases with commas or new lines when you type them. A space alone does not separate, since "home baking" is one idea. Old hashtags are an exception: "#one #two" is read as two.`,
	features: [
		"Joins phrases and removes signs that would cut a hashtag short",
		"Capital at the start of each word, or all small letters",
		"Removes repeats, also when only the capitals differ",
		"Keeps accents and works with Hindi and other scripts",
		"Lists what could not become a hashtag",
		"Spaces, line breaks or commas, with or without #",
	],
	howToUse: {
		name: "How to turn words into hashtags",
		steps: [
			{ name: "Enter the words", text: "Put a comma or a new line between phrases, or paste an old set of hashtags." },
			{ name: "Choose Capitals", text: "#OpenSource is easier to read than #opensource and finds the same posts." },
			{ name: "Choose Separate with", text: "Spaces for captions, commas for most scheduling apps." },
			{ name: "Press Format hashtags", text: "Read the notes about repeats and dropped entries, then copy the list." },
		],
	},
	faqs: [
		{ question: "Can a hashtag have spaces?", answer: "No. It ends at the first space. Join the words and start each with a capital, as in #HomeBaking." },
		{ question: "Can a hashtag contain numbers?", answer: "Yes, together with letters: #Euro2028 works. A tag of digits only, such as #2028, is not turned into a link on X, so the tool leaves it out." },
		{ question: "Do capitals change which posts I appear in?", answer: "No. The same tag page opens for any mix of capitals." },
		{ question: "Which signs are allowed?", answer: "Letters, digits and the underscore. A hyphen, an apostrophe, a dot or & ends the tag, so the tool removes them." },
		{ question: "Where do I get ideas for tags?", answer: "Look at the tags on posts like yours, or build word combinations with the hashtag generator. Then clean the set here." },
	],
	seoDescription: "Turn words and phrases into clean hashtags: one # each, readable capitals, no repeats. Handles accents, Hindi and old hashtag lists.",
};

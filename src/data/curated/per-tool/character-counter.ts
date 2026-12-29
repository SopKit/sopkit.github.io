import type { ManualToolContent } from "../../tool-manual-content";

// Limits were checked against docs.x.com, twitter-text's v3 configuration and
// test cases, the GSM 03.38 table at unicode.org, Twilio's SMS guide, Google
// Search Central and the Instagram Help Center.
export const content: ManualToolContent = {
	whatItIs: `This character counter shows how long your text is and whether it fits an X post, a text message, a page title, a meta description, an Instagram bio or a limit you type in yourself. Each limit is counted by that service's own rules, because the same sentence can be 107 characters in one place and 73 in another.

## Why one text has several lengths

Press Try a sample. It loads a line with a long dash, a curly apostrophe, a party emoji and a web address. You see 107 characters. The other counts are:

- X post: 73. X counts any link as 23 characters whatever its real length, and any emoji as 2.
- Text message: 108 units in 2 parts, because the emoji takes two units.
- UTF-8: 114 bytes, which matters for databases and some programming interfaces.

A family emoji shows this at its most extreme. On screen it is one character. X counts 2. A web form with a maxlength counts 11, because the picture is four people held together by three invisible joiners.

## X posts

A post holds 280 weighted characters. Letters from most alphabets, including Hindi, Arabic and Russian, count as 1. Chinese, Japanese and Korean characters count as 2, so a post in those languages stops at 140. Accents typed separately are merged first, so "café" is always 4. We ran this counter on the test cases X publishes for developers. It matched all but one, a case about Japanese characters inside a web address. Accounts with longer posts have a higher limit, which is not shown here.

## Text messages

A plain SMS carries 160 characters in an alphabet called GSM-7. Longer messages are sent in parts of 153, since each part needs room for a joining code. The euro sign, square and curly brackets, the backslash, the tilde, the caret and the vertical bar take two places each.

One character outside that alphabet changes everything. The whole message switches to Unicode, with room for 70 characters, or 67 per part. An emoji does it. So does a curly quote pasted from a word processor. The tool lists the characters responsible, and the button Replace curly quotes and long dashes swaps the ones that have a plain equivalent. Take the emoji out of the sample as well and it drops from 2 parts to 1. Operators charge by the part, so this can halve the price of a bulk message.

Hindi, Tamil, Arabic and other scripts always need Unicode, so plan for 70.

## Titles, descriptions and bios

- Google sets no character limit for page titles or meta descriptions. It cuts them to fit the screen, so the 60 and 155 shown are rules of thumb, not rules.
- An Instagram bio is limited to 150 characters. Instagram does not explain how it counts emoji, so the tool takes the longer count, where one emoji is 2 or more. Leave some room if your bio is full of them.

## Your own limit

Type any number under Your own limit and choose what to count: characters, characters without spaces, UTF-16 units or bytes. Use UTF-16 units for a web form that stops you typing, because that is how browsers apply maxlength.`,
	features: [
		"Characters with and without spaces, letters only, words, UTF-16 units and UTF-8 bytes",
		"X post length with links at 23, emoji at 2 and Chinese, Japanese and Korean characters at 2",
		"SMS parts for GSM-7 and Unicode, with the exact characters that force the switch",
		"One button to swap curly quotes, long dashes and ellipses for plain ones",
		"Guides for page titles and meta descriptions, marked as guides because Google sets no limit",
		"Your own limit from 1 to 1,000,000, counted in characters, UTF-16 units or bytes",
	],
	howToUse: {
		name: "How to check a character limit",
		steps: [
			{ name: "Paste the text", text: "Put your post, message, title or bio in Your text. The first number is what you would count by eye." },
			{ name: "Find your line under Limits", text: "Each row shows the count, the limit and how many characters are left or over." },
			{ name: "Fix a costly text message", text: "If the SMS row says Unicode, read Caused by and press Replace curly quotes and long dashes, or delete the characters it names." },
			{ name: "Add a limit that is not listed", text: "Enter it in Your own limit and pick a unit in Count it in." },
		],
	},
	faqs: [
		{ question: "How many characters can a post on X have?", answer: "280 for a standard account. Links count as 23 each and emoji as 2, so the visible length can be longer or shorter than 280." },
		{ question: "Why is my text message split in two?", answer: "Either it is over 160 characters, or it is over 70 and contains something outside the basic SMS alphabet, such as an emoji or a curly apostrophe." },
		{ question: "How many characters does an emoji count as?", answer: "On X, always 2. In a text message a simple emoji is 2 units, and one made of several emoji, such as a family or a skin tone, is more." },
		{ question: "How long should a meta title be?", answer: "Google publishes no limit and trims titles to the width of the screen. Around 60 characters is a common guide; put the important words first." },
		{ question: "What is the character limit for an Instagram bio?", answer: "150 characters, according to Instagram's Help Center. Spaces are included." },
		{ question: "Do line breaks count?", answer: "Yes. The tool counts each one as a character, and so do X and SMS." },
	],
	seoDescription: "Count characters and check X post, SMS, meta title and Instagram bio limits. Links, emoji and SMS parts are counted by each service's own rules.",
};

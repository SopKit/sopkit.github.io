import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Write something once and get it back as many times as you like, up to 100,000 copies, each on a new line or joined with a space, a comma or a sign of your own.

## What it makes

"ab" repeated three times with a new line in between gives three lines of ab. With numbering on, they start with 1, 2 and 3. A text of several lines is repeated as a block, so a four-line address can fill a page of labels.

The full result may hold 10 million characters. That is more than most programs can paste comfortably, and the page tells you if your number would go past it.

## Good reasons to repeat a text

- Test data. A form field that says 255 characters should be tried with 255 and with 256. Repeat the letter a that many times with nothing in between.
- Placeholder rows for a table or a print layout.
- Writing exercises for children, or lines to trace.
- A divider: one hyphen, repeated 40 times.
- A birthday message with a heart 100 times over.

## Before you paste it into a chat

A message with a thousand hearts is fun for the two people who agreed on it. In a group it hides what others wrote, and older phones can freeze while they draw a very long message. WhatsApp and Telegram also limit the length of a message, so a large result arrives cut into pieces or not at all. Accounts that send the same text again and again can be blocked as spam. The page only makes the text. It sends nothing.

## Separators

New line is the usual choice. Take Nothing for test strings, and Comma and space for lists that go into a spreadsheet or a query. With Your own text you can put anything between the copies, for example " | ". The separator stands between the copies only, never after the last one, which matters when you count characters.`,
	features: [
		"Up to 100,000 copies in one go",
		"New line, space, comma, nothing or your own separator",
		"Optional numbering for each copy",
		"Repeats blocks of several lines as they are",
		"Warns before the result grows past 10 million characters",
	],
	howToUse: {
		name: "How to repeat a text many times",
		steps: [
			{ name: "Enter the text", text: "Type it into Text to repeat. Emoji and line breaks are fine." },
			{ name: "Set the number", text: "Fill in How many times." },
			{ name: "Decide on the gap", text: "Choose under Between the repeats, and switch on Number the repeats if you need to count them." },
			{ name: "Copy it", text: "Press Copy text, or download the file when it is very long." },
		],
	},
	faqs: [
		{ question: "How do I repeat a text 1000 times?", answer: "Enter the text, type 1000 into How many times and copy the result. No typing or dragging is needed." },
		{ question: "How do I make a string of exactly 500 characters?", answer: "Repeat a single letter 500 times with nothing between the copies. A longer word gives its own length times the number of copies." },
		{ question: "Will WhatsApp send the whole result?", answer: "Only up to its limit for one message. Past that, the rest is dropped or refused, so keep it to a few hundred copies of a short text." },
		{ question: "Can I do this in Excel?", answer: "Yes, for one cell: =REPT(\"ab\",3) gives ababab. A cell holds at most 32,767 characters." },
	],
	seoDescription: "Repeat a word, line or block of text up to 100,000 times, with new lines, commas or your own separator, numbered if you like. Copy or save it.",
};

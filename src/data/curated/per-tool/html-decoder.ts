import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against the HTML Living Standard: named character references
// (entities.json: 2,125 names with a semicolon, 106 without) and the numeric
// character reference end state (Windows-1252 table, U+FFFD).
export const content: ManualToolContent = {
	whatItIs: `Paste text full of codes such as &amp;, &#8217; or &nbsp; and this page turns them back into normal characters. It decodes by the rules browsers follow, knows all 2,125 named entities of the HTML standard, and lists every code it found next to the character it stands for.

## Text that was encoded twice

This is the reason most people end up with visible codes. A program encodes & as &amp;, the next program encodes the new & once more, and Fish &amp;amp; chips appears where Fish & chips was meant. One round of decoding gives Fish &amp; chips, which still looks broken.

The page notices this. When entities are left in the result, it says how many and offers Decode the result again. Load the page and press it once: the sample line ends as Fish & chips — £8.50 – café 🐟 © The Old Pier.

## Codes in feeds, exports and page source

A few that come up again and again:

- &#8217; and &rsquo; are the curly apostrophe in don’t, common in WordPress titles.
- &#8211; is the short dash and &mdash; the long one.
- &nbsp; is a space that does not break the line. It looks like a normal space after decoding but is a different character, U+00A0, which can make a spreadsheet lookup or a search fail. The table shows its number.
- &#8203; is a zero-width space, which you cannot see at all.

## Numbers that are not what they claim

&#150; should be a control character according to Unicode. Old Windows programs used 150 for a dash, so the HTML standard tells browsers to show –, and this tool does the same and adds a note. Codes such as &#0; or &#xD800; stand for no character and come out as �.

## Entities without a semicolon

Browsers accept 106 older names without the final semicolon, so &copy in the sample still becomes ©, while &hearts without its semicolon would stay as it is. In a web address this is a trap: ?a=1&copy=2 turns into ?a=1©=2. Browsers make an exception for that inside a link attribute, but this page cannot know where your text came from. Switch on "Only decode entities that end in a semicolon" before you decode addresses or query strings.

## Decoded HTML is shown, never run

If the result contains tags, they appear as text. Nothing is executed and no image is loaded, so you can look at a suspicious snippet here. Pasting that decoded text into a live page is another matter: it is code again at that point.`,
	features: [
		"Knows the 2,125 named entities of the HTML standard, plus decimal and hexadecimal numbers",
		"Detects double encoding and decodes again with one button",
		"Table of every entity found, its character, its code point and how often it occurs",
		"Reads numbers 128 to 159 as Windows characters, as browsers do",
		"Optional strict mode that leaves entities without a semicolon alone",
		"Reports names it does not know and leaves them unchanged",
	],
	howToUse: {
		name: "How to decode HTML entities",
		steps: [
			{ name: "Paste the encoded text", text: "Put it into Text with HTML entities. The decoded version appears below at once." },
			{ name: "Protect addresses", text: "If the text contains links with several parameters, turn on Only decode entities that end in a semicolon." },
			{ name: "Check for a second layer", text: "If a line says the result still holds entities, press Decode the result again until it disappears." },
			{ name: "Copy or download", text: "Take the text with Copy, or save it as decoded.txt." },
		],
	},
	faqs: [
		{ question: "What does &#39; mean?", answer: "It is an apostrophe. 39 is its number in ASCII and Unicode, and &#x27; is the same number in hexadecimal." },
		{ question: "Why do I see &amp;nbsp; on my page?", answer: "The & of &nbsp; was encoded a second time. Decode once to get &nbsp;, and fix the step that encodes text which is already encoded." },
		{ question: "Does this remove HTML tags?", answer: "No. It changes codes into characters and leaves tags in place. Use the Strip HTML Tags tool for that." },
		{ question: "Can it repair text like donâ€™t?", answer: "No. That is a character encoding mistake, UTF-8 read as Windows-1252, and there are no entities in it to decode." },
		{ question: "Why is one entity left in the result?", answer: "Either its name does not exist, in which case it is listed under the result, or it was encoded twice and needs another round." },
	],
	seoDescription: "Turn &amp;, &#8217;, &nbsp; and 2,125 other HTML entities back into text. Spots double encoding and lists each code it decoded.",
};

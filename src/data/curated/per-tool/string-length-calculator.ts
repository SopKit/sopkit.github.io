import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `How long is this string? There are at least five right answers, and this page shows them together: characters as a reader sees them, code points, UTF-16 units, and bytes in UTF-8 and UTF-16.

## One string, five lengths

Take é👍🏽, an accented letter and a thumb with a skin tone.

- A reader sees 2 characters.
- Unicode counts 3 code points, since the skin tone is a character of its own.
- JavaScript, Java and C# report a length of 5. They count UTF-16 units, and each half of the emoji needs two.
- In UTF-8 the string takes 10 bytes, in UTF-16 also 10.

If the é was typed on some systems as e plus a separate accent, every number except the first goes up by one or more. That is why two strings that look the same can have different lengths.

## Which number do you need?

- A limit in a form or on a social network: characters. Networks have their own rules on top. X, for example, counts an emoji as two.
- maxlength on an HTML input, or .length in a script: UTF-16 units.
- len() in Python 3: code points.
- VARCHAR(50) in PostgreSQL and MySQL: 50 characters, meaning code points. In Oracle and SQL Server the figure may stand for bytes, so check the column.
- An HTTP Content-Length header, a file size or an index limit: UTF-8 bytes.
- An SMS: 160 characters of the basic GSM alphabet, but only 70 as soon as one other character, such as a Hindi letter or an emoji, is in the message.

Type your limit into Limit to check against and the page says how much room is left, or how much is over.

## Why databases cut Hindi text early

Letters of the Latin alphabet take one byte in UTF-8, those of Greek, Cyrillic and Arabic two, Devanagari and Chinese three, and most emoji four. A field that holds 60 bytes has room for 60 English letters but only 20 Hindi ones. When a name arrives shortened, compare the byte count with the size of the column before you look for a bug anywhere else.`,
	features: [
		"Counts visible characters, code points, UTF-16 units and bytes together",
		"Treats an emoji with a skin tone, or a family emoji, as one character for the reader",
		"Compares the length with a limit you enter",
		"Counts words, lines and characters without spaces",
		"All counts can be copied as plain text",
	],
	howToUse: {
		name: "How to find the length of a string",
		steps: [
			{ name: "Paste the string", text: "Put it into String to measure. Spaces and line breaks count, so leave out any that do not belong to it." },
			{ name: "Pick the right figure", text: "Look at For readers when a person set the limit, and at For programs and databases when software did." },
			{ name: "Test a limit", text: "Enter a number in Limit to check against, such as 160." },
		],
	},
	faqs: [
		{ question: "Do spaces count in string length?", answer: "Yes. A space is a character of one byte. The figure Without spaces leaves out spaces, tabs and line breaks." },
		{ question: "Why is an emoji longer than one?", answer: "Programs count units of storage. Most emoji take two UTF-16 units and four UTF-8 bytes, and those with a skin tone or several people take more." },
		{ question: "How many bytes is one character?", answer: "In UTF-8 between one and four. English letters and digits take one, é takes two, हि takes six because it is made of two code points." },
		{ question: "Is a line break one or two characters?", answer: "Here it is one, as in Linux and macOS. Windows files store two, carriage return and line feed, which makes the file larger than the byte count shown." },
		{ question: "How do I get the length in code?", answer: "In JavaScript [...text].length counts code points and new TextEncoder().encode(text).length counts UTF-8 bytes. In Python use len(text) and len(text.encode())." },
	],
	seoDescription: "Find the length of a string in characters, code points, UTF-16 units and UTF-8 bytes, and check it against a limit. Emoji are counted correctly.",
};

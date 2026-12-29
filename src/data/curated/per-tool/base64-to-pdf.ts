import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste a Base64 string and get the PDF that is hidden in it. This is a common task when an API, an e-mail source or a database field holds a document as a long run of letters that often starts with JVBERi0.

## You do not have to clean it up

The string can be taken as you find it:

- a data URL such as data:application/pdf;base64,JVBERi0...
- a value in quotes, or a whole JSON object with the string inside
- text with real line breaks, or with \\n written out, as in code
- the URL-safe kind with - and _ in place of + and /
- strings without the = signs at the end

## The PDF is opened before you get it

Many decoders hand you a file without looking at it. This one opens the PDF once and tells you the number of pages and bytes. Our sample string decoded to 1,670 bytes with two pages. You can predict the size: four letters of Base64 hold three bytes, so 1,670 bytes need 2,228 letters.

## If something is wrong, you learn what

- "The PDF is cut off": the end mark is missing. Consoles, log files and spreadsheets shorten long text; an Excel cell ends at 32,767 characters, which is about 24 KB of PDF.
- "It decodes to a PNG picture": the string is fine, but it is not of a PDF.
- "It decodes to a web page": the program that saved the string got an error or login page instead of the document.
- "Base64 again": the data was encoded twice.
- "It contains ...": the message shows the first character that does not belong to Base64.

The string is decoded in your browser, so contracts and payslips do not leave your device. Even so, do not run a file from an unknown sender: a PDF from Base64 is as safe or unsafe as the same PDF sent by mail.`,
	features: [
		"Accepts data URLs, JSON, quoted strings and mail parts",
		"Understands URL-safe Base64 and missing = signs",
		"Opens the PDF and shows its page count and size",
		"Names the real kind of data when it is not a PDF",
		"Spots strings that were cut off or encoded twice",
		"Reads the string from a text file when it is too long to paste",
	],
	howToUse: {
		name: "How to turn Base64 into a PDF",
		steps: [
			{ name: "Bring the string", text: "Paste it into the text box, or choose a .txt, .b64 or .json file for very long ones." },
			{ name: "Name the file", text: "Type a name in PDF filename, or leave it empty for decoded.pdf." },
			{ name: "Convert", text: "Press Convert to PDF, then look at the page count and size, or at the message if the string is faulty." },
			{ name: "Download", text: "Save the PDF and open it in your reader." },
		],
	},
	faqs: [
		{ question: "How can I tell that a string is a PDF?", answer: "It starts with JVBERi0, which is Base64 for the first letters of each PDF, %PDF-." },
		{ question: "What is the longest string it takes?", answer: "There is no fixed limit. Pasting more than a few megabytes makes the text box slow, so choose a file then." },
		{ question: "Does it work with a password-protected PDF?", answer: "Yes. You get the PDF as it is, and your reader asks for the password. Only the page check is skipped." },
		{ question: "Can I do the same on the command line?", answer: "Yes, with base64 -d file.txt > file.pdf on Linux, or base64 -D -i file.txt -o file.pdf on a Mac. Both need the plain string without a data URL in front." },
		{ question: "How do I go the other way?", answer: "Use a file to Base64 encoder. The result will be about a third larger than the PDF." },
	],
	seoDescription: "Decode a Base64 string or data URL to a PDF. Works with JSON, quotes and line breaks, opens the PDF to check it, and says what is wrong with a bad string.",
};

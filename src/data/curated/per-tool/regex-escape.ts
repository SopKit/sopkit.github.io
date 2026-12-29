import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Put a backslash in front of every sign that has a meaning in a regular expression, so a search finds the text exactly as you typed it. "open (local)?" becomes open \\(local\\)\\?.

## Twelve signs with a second meaning

. * + ? ^ $ { } ( ) | [ ] and the backslash itself are instructions in a pattern. If you search for "3.50" with an unescaped dot, "3x50" is found as well. If you search for "C++", the pattern is an error in some languages and means something else in others. Escaped, it is C\\+\\+.

The slash is a special case. Between slashes, as in /https:\\/\\/example\\.com/, it needs a backslash, or the pattern ends there. In new RegExp("...") it does not. Switch the option off for that case.

## In a program

Do not escape by hand when the text comes from a user. Many languages have a function for it: re.escape in Python, preg_quote in PHP, Regex.Escape in C#, Pattern.quote in Java. JavaScript has RegExp.escape in current browsers. For older ones this line does the same job:

text.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&")

A search field that puts raw text into a pattern stops working as soon as somebody types a bracket. It can even be made to hang.

## Double backslashes

Inside a string of Java, JSON or JavaScript, a backslash itself has to be doubled: "C\\\\+\\\\+". This tool writes the pattern and not the string. Run the result through the JSON escape tool if you need it in quotes.

Inside square brackets most of the signs are harmless. Extra backslashes do no harm there.`,
	features: [
		"Escapes all signs with a meaning in JavaScript, Python, PHP, Java and .NET",
		"Optional backslash before a slash",
		"Works for several lines",
		"Leaves letters, digits and spaces as they are",
		"Result can be pasted straight into the regex tester",
	],
	howToUse: {
		name: "How to escape text for a regex",
		steps: [
			{ name: "Paste the text", text: "Enter exactly what you want to find." },
			{ name: "Decide about the slash", text: "Keep the option on for /pattern/, switch it off for new RegExp()." },
			{ name: "Run it", text: "Press Run Regex Escape." },
			{ name: "Combine it", text: "Put your own pattern parts, such as ^ or \\d+, around the result." },
		],
	},
	faqs: [
		{ question: "Do I have to escape a hyphen?", answer: "Only inside square brackets, where a-z means a range. Put it first or last there." },
		{ question: "Do quotes need a backslash?", answer: "Not for the regex. They may need one for the string in your program." },
		{ question: "How do I search for a backslash?", answer: "Write \\\\ in the pattern." },
		{ question: "Is there a way to search without a regex?", answer: "Yes, and it is often better: includes in JavaScript, \"in\" in Python, grep -F in the shell." },
	],
	seoDescription: "Escape text for a regular expression, so . * + ? ( ) [ ] and other signs are found as typed. With the functions that do it in Python, PHP, Java and C#.",
};

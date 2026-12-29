import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `One box for nine kinds of code. Paste JSON, HTML, CSS, JavaScript, TypeScript, SQL, XML, YAML or Markdown, and the tool recognises the language and formats it at once.

## How the language is found

The first signs decide in most cases: a bracket for JSON, a < for HTML or XML, SELECT for SQL. Then typical words follow, such as interface for TypeScript or const for JavaScript. The line under the result says what was assumed. Short snippets can be ambiguous, so choose the language yourself if the guess is wrong. That also switches the example, but never replaces text of your own.

## What each language gets

- JSON is indented without being recalculated. A number like 12345678901234567890 keeps every digit, and 1.50 stays 1.50
- HTML, CSS, SCSS, Less, JavaScript, TypeScript, YAML and Markdown are printed by Prettier
- SQL gets capital keywords and one clause per line, and the dialect is detected
- XML is indented only between tags, so sentences keep their spaces

## Indentation

Choose 2 spaces, 4 spaces or a tab. YAML is the exception: tabs are forbidden there, and the tool uses 2 spaces instead. If you mix projects, look at the .editorconfig file of each one, because it states what the team agreed on.

## Mistakes

A formatter has to understand the code. If a bracket is missing, you get the line and the column and no half-finished result. For JSON and XML the message also says what was expected there.

There are separate pages for JSON, SQL and XML with more settings, such as sorting keys or choosing a database.`,
	features: [
		"Recognises nine languages by itself",
		"Prettier for web languages, own printers for JSON and XML",
		"2 spaces, 4 spaces or tabs",
		"Errors with line and column",
		"Long numbers in JSON stay exact",
		"Opens and saves code files",
	],
	howToUse: {
		name: "How to format code",
		steps: [
			{ name: "Paste the code", text: "Put it into Code, or open a file." },
			{ name: "Check the language", text: "Read the note under the result and set Language if it is wrong." },
			{ name: "Choose the indentation", text: "2 spaces, 4 spaces or Tab." },
			{ name: "Take the result", text: "Press Copy code or download it." },
		],
	},
	faqs: [
		{ question: "Which style does it use?", answer: "The default style of Prettier for web languages, with your choice of indentation." },
		{ question: "Can it format Python, Java or PHP?", answer: "No. Python has Black, Java has google-java-format and PHP has PHP-CS-Fixer. They run on your computer." },
		{ question: "Is my code uploaded?", answer: "No. The formatters are loaded into your browser and run there." },
		{ question: "Why is my snippet read as the wrong language?", answer: "Very short pieces fit several languages. Set Language, and the guess is no longer used." },
	],
	seoDescription: "Format JSON, HTML, CSS, JavaScript, TypeScript, SQL, XML, YAML and Markdown in one box. The language is detected and errors show line and column.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste JavaScript or TypeScript in any state and get it back in the standard style of Prettier: two spaces, double quotes, a semicolon after every statement and lines that end near 80 characters.

## Why everybody gets the same style

Prettier has few options on purpose. It reads the program, throws the old layout away and prints it again. The result depends on the code and not on the person, so two people who format the same file get the same text. That ends arguments about commas and keeps a comparison of two versions free from noise.

const files = ["image.png", "workshop.pdf"] stays on one line, as it fits. The same list with ten names is broken into one name for each line. You do not decide this yourself, the width does.

## Choose the language first

JavaScript, JSX, TypeScript and TSX have different grammars. <Item>value is a type in TypeScript and an element in JSX. If you see an error in code that is right, the Language field is the first thing to check. JavaScript mode accepts JSX in most cases, and TypeScript mode reads plain JavaScript too.

## What it does not repair

A missing bracket or a stray comma stops it with the line and column, because a formatter must understand the code before it prints it. It also leaves your program as it is. Unused variables, == where === was meant and long functions stay. A linter such as ESLint finds those.

Minified files get their line breaks back, though the short names remain. For packed code, or texts written as codes, use the deobfuscator.`,
	features: [
		"Prettier style for JavaScript, JSX, TypeScript and TSX",
		"Reports the place of a syntax error",
		"Comments stay where they belong",
		"Brings minified files back into lines",
		"Works without a project or a configuration file",
	],
	howToUse: {
		name: "How to format JavaScript",
		steps: [
			{ name: "Paste the code", text: "Put a file or a snippet into Input." },
			{ name: "Choose the language", text: "Set Language to JavaScript, JSX, TypeScript or TSX." },
			{ name: "Run it", text: "Press Run JavaScript Beautifier." },
			{ name: "Copy or save", text: "Take the text or download the file with the right ending." },
		],
	},
	faqs: [
		{ question: "Can I set four spaces or single quotes?", answer: "Not here. The code formatter on this site offers 2 spaces, 4 spaces or tabs." },
		{ question: "Does formatting change what the code does?", answer: "No. Only spaces, line breaks, quotes and optional semicolons and commas change." },
		{ question: "Why does Prettier add parentheses?", answer: "Where the order of operations is easy to misread, it makes it visible. The result of the calculation is the same." },
		{ question: "Can it format JSON?", answer: "Use the JSON formatter. JSON has no trailing commas and no comments, and that tool knows the rules." },
	],
	seoDescription: "Format JavaScript, JSX, TypeScript or TSX in Prettier style. Shows the line of a syntax error and brings minified files back into readable lines.",
};

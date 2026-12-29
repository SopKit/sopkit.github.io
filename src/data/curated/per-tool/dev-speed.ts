import type { ManualToolContent } from "../../tool-manual-content";

// Checked against src/lib/typing/code-typing.ts and DevSpeedChallenge.tsx.
export const content: ManualToolContent = {
	whatItIs: `Type a short piece of real code and get your speed in words per minute, your accuracy, and a list of the characters you missed most. There are 16 texts in JavaScript, TypeScript, Python, Java, Go, Rust, SQL, CSS and HTML, and you can paste your own.

Ordinary typing tests use plain words. Code is different: brackets, quotes, underscores and arrows need Shift, AltGr or a stretch to the edge of the keyboard. People who type prose quickly are often a good deal slower here, and that is normal.

## How it counts

One word is five keys, the rule that other typing tests use. If you type 240 characters in one minute, that is 240 / 5 = 48 words per minute. Accuracy is the share of correct keys among all keys you pressed.

A wrong key does not move the cursor. You see that it was wrong and type the right one, so there is no going back with Backspace, and at the end the text is always complete. A slip costs you time and accuracy, but it does not count as a typed character.

You press Enter at the end of a line. The spaces at the beginning of the next line are filled in, just as an editor would do it. The clock starts with your first key and not when the page opens.

## Using the result

The list Characters you missed most is worth more than the speed. If { and [ are at the top, practice those two for a few minutes, and use the finger that is meant for them. On German, French and other layouts, brackets sit on AltGr, which is why many programmers there switch to a US layout for code.

To compare results, use the same text each time. An SQL query in capitals and a line of HTML are not equally hard. Your best speed for each text is remembered in this browser.

## What it does not measure

Editors complete names, close brackets and indent. Real programming is mostly reading and thinking, so a high score here does not make a better programmer. What practice does bring is that you can keep your eyes on the code and off the keyboard.

A keyboard on a phone changes the outcome a lot, because symbols are on a second page. The test works there, but compare such results only with each other.`,
	features: [
		"Real code in nine languages, with symbols, indentation and line breaks",
		"Your own text, for example from the project you work on",
		"Speed, accuracy, time and personal best while you type",
		"List of the characters you got wrong most often",
		"Line beginnings are indented for you, as in an editor",
	],
	howToUse: {
		name: "How to test your code typing speed",
		steps: [
			{ name: "Choose a text", text: "Set Language and Text, or choose Your own code and paste something into Code to type." },
			{ name: "Start typing", text: "Click into the code and type. The time runs from the first key." },
			{ name: "Mind the marked character", text: "It turns red when a key was wrong and waits for the right one." },
			{ name: "Read the result", text: "Look at speed and accuracy, then at Characters you missed most." },
			{ name: "Repeat", text: "Press Start again to try to beat your best." },
		],
	},
	faqs: [
		{ question: "What is a good typing speed for a programmer?", answer: "There is no agreed figure, and studies of typing use prose. Take your own first result as the baseline and watch whether accuracy stays above 95% as you get faster." },
		{ question: "Why am I slower here than in other typing tests?", answer: "Code has many more symbols, and few of its lines look like words your fingers already know. Mixed case adds another Shift press in the middle of a name." },
		{ question: "Do tabs count?", answer: "No. Indentation is skipped, so it makes no difference whether your code uses tabs or spaces." },
		{ question: "Is my own code sent anywhere?", answer: "No. It is compared in your browser, and only your best speeds are stored there." },
		{ question: "How can I get faster at symbols?", answer: "Slow down until you hardly make mistakes, and repeat one short text. Speed follows by itself once your fingers know where each symbol is." },
	],
	seoDescription: "Typing test with real code in JavaScript, Python, Rust, Go, SQL and more, or your own. Shows speed, accuracy and the symbols you miss most often.",
};

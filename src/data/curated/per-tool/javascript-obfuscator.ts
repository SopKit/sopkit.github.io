import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make JavaScript hard to read. Names lose their meaning, texts are hidden behind numbers, and the code still does the same work. It slows down copying. It does not make a secret safe.

## What the options do

Hide texts replaces strings such as "Save failed" with a call that decodes them, so a search in the file finds nothing. Hide property and method names writes user.email as user["..."] with a hidden text. Rename functions of the outer level also changes the names at the top of the file. Leave it off if another file or an onclick in your HTML calls them.

Local names are always shortened, and comments and line breaks are always removed.

## What it can and cannot do

Someone who wants to know how your code works will find out. The browser has to run the program, so everything needed to understand it is in the file. Deobfuscators, including the one on this site, bring back structure and texts in seconds. The names of variables are lost for good, and that is the real obstacle.

So use it to protect a small game from being copied in five minutes, or to keep a puzzle from being solved with "view source". Do not use it to hide an API key, a password or a licence check. Those belong on a server.

## The price

- The file grows, because every hidden text needs its decoder
- It runs somewhat slower where texts are used often
- Error messages name functions such as a and b
- Virus scanners and app stores look closer at obfuscated files, and the rules for Chrome extensions forbid them

Test the result as you would test new code. Programs that build property names from texts, or that use eval, can break.`,
	features: [
		"Hides texts behind a decoder",
		"Optional hiding of property and method names",
		"Shortens local names and, if you want, those of the outer level",
		"Removes comments and line breaks",
		"Runs in your browser, so your source is not sent anywhere",
	],
	howToUse: {
		name: "How to obfuscate JavaScript",
		steps: [
			{ name: "Paste the code", text: "Put working JavaScript into the box named JavaScript." },
			{ name: "Choose the options", text: "Start with Hide texts. Add the others one at a time." },
			{ name: "Press Obfuscate", text: "The result appears in Obfuscated JavaScript." },
			{ name: "Test", text: "Run it in your page, then keep the readable source in a safe place." },
		],
	},
	faqs: [
		{ question: "Can obfuscated code be reversed?", answer: "The structure and the texts yes, the original names and comments no." },
		{ question: "Will it hide my API key?", answer: "No. The key is sent with each request and is visible in the network panel. Keep it on a server that makes the call for you." },
		{ question: "Is it allowed in browser extensions?", answer: "The Chrome Web Store refuses obfuscated code. Minified code is allowed." },
		{ question: "Why is the file larger than before?", answer: "Texts are stored as numbers together with the code that decodes them." },
	],
	seoDescription: "Obfuscate JavaScript in your browser: hide texts and property names, shorten variables and drop comments. Says clearly what it cannot protect.",
};

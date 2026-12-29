import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste minified, packed or obfuscated JavaScript and get code you can read: one statement on each line, decoded texts, and calculations such as 0x1f + 3 worked out.

## What it can bring back

- Line breaks and indentation of minified files
- The code inside the well-known eval(function(p,a,c,k,e,d) packer
- Texts written as \\x48\\x65 or \\u0048, which become letters again
- Numbers in unusual notation, and texts that were cut into pieces and added together
- obj["name"], which becomes obj.name

With Work out constants, the tool replaces expressions that always have the same result. !0 becomes true, and "ab" + "cd" becomes "abcd".

## What is lost

The names. If a program was shortened to a(b, c), no tool knows what a, b and c were called. Comments are gone too. Read from the texts that are visible: a message, an address or the id of an element tells you what a function does, and then you can rename it in your editor.

Heavy protection with its own small machine inside the code stays hard to read. The structure gets clearer, the meaning does not.

## It reads and does not run

Suspicious code is a common reason to come here: a script that somebody found in the theme of a website, for example. This tool analyses the text and never executes the program, also when it unpacks an eval. Look for fetch, document.createElement("script"), atob and long addresses in the result.

If you find a script that you did not put on your site, removing it is not enough. The way in is still open. Update the system, change the passwords and compare the files with a clean copy.`,
	features: [
		"Formats minified code",
		"Unpacks the common eval packer without running it",
		"Decodes hexadecimal and Unicode escapes in texts",
		"Works out constant expressions on request",
		"Adjustable indentation",
	],
	howToUse: {
		name: "How to deobfuscate JavaScript",
		steps: [
			{ name: "Paste the code", text: "Put it into the input box. Leave out the script tags." },
			{ name: "Press Make readable", text: "The result appears in Readable JavaScript." },
			{ name: "Add Work out constants", text: "Switch it on if you see many calculations with fixed numbers." },
			{ name: "Search for traces", text: "Look for addresses, messages and names of elements to understand each part." },
		],
	},
	faqs: [
		{ question: "Can it restore the original variable names?", answer: "No. They are not in the file. A source map, if the site publishes one, has them." },
		{ question: "Is it dangerous to paste malware here?", answer: "The code is only read and never executed. Do not run the result in your own browser." },
		{ question: "Why is part of the code still unreadable?", answer: "Texts that are decoded by a function inside the program need that function to run. The tool does not run it on purpose." },
		{ question: "Is it legal to read the code of other sites?", answer: "Reading what a browser receives is normal. Copying it is a matter of copyright and of the terms of the site." },
	],
	seoDescription: "Make obfuscated or minified JavaScript readable: formats, unpacks eval packers, decodes escapes and works out constants, without running the code.",
};

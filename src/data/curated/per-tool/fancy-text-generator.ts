import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a name or a line and copy it in bold, italic, cursive, blackletter, double-struck, bubble or small capital letters. The result is plain Unicode text, so it works in an Instagram bio, a WhatsApp message or a game name without any font.

## How letters without a font are possible

Unicode, the list of all characters, holds several copies of the Latin alphabet that were added for mathematics. A formula can use a bold x and a script x with different meanings, so each has its own number. The tool swaps every letter you type for its twin in one of these sets. Bubble letters and squares come from other parts of the list.

A few letters of these sets had been in the list earlier for other reasons, for example ℎ, ℬ and ℝ. The tool uses them where they belong, so no word has a gap or a letter from a different style.

## Where it breaks

- Screen readers may skip the letters or read each one as "mathematical bold a". Never write a whole post this way, and keep your name readable somewhere.
- Search does not always match. Somebody who types your name in normal letters may not find a fancy one.
- Some games and older phones show empty boxes for the rarer sets. Bold and italic have the best chance.
- Letters with accents, Hindi, Arabic and other scripts have no twins and stay as typed.

Digits exist in bold, double-struck, sans and monospace, but not in cursive or blackletter. There the normal digits are kept.

## Good places for it

One word in a profile, a divider, a heading in a chat, a guild tag. In a CV, a form or a web page, real bold is better: use the formatting of the program, because these characters are not letters to a spelling checker or to software that reads applications.

If you received such text and want it back to normal, the fancy to plain converter does the reverse.`,
	features: [
		"Cursive, blackletter, bubble, square, bold, italic and more from one line of input",
		"Correct twins for the letters that Unicode stores elsewhere, such as h, B and R",
		"One copy button for every style",
		"Styles are grouped, so a long list stays easy to scan",
		"Works in every app that accepts Unicode text",
	],
	howToUse: {
		name: "How to make fancy text",
		steps: [
			{ name: "Type", text: "Write a word or a short line into Your text." },
			{ name: "Look through the groups", text: "Each style shows your own words, not a sample." },
			{ name: "Copy one", text: "Press the copy button beside it." },
			{ name: "Paste and look", text: "Put it into the app and check it on a second phone if other people should read it." },
		],
	},
	faqs: [
		{ question: "Is this a font?", answer: "No. Each sign is its own Unicode character, which is why it survives copying. A font only changes how a normal letter is drawn." },
		{ question: "Why do I see boxes instead of letters?", answer: "The device has no font with those characters. Bold and italic are supported more widely than blackletter or squares." },
		{ question: "Can I use it as a username?", answer: "Often in the display name, seldom in the login name. Most services allow only plain letters, digits and an underscore there." },
		{ question: "Will it hurt my reach?", answer: "People who search for a word written this way may not find the post. Keep names, places and hashtags in normal letters." },
		{ question: "How do I turn it back?", answer: "Paste it into the fancy text to plain text converter." },
	],
	seoDescription: "Turn plain text into bold, italic, cursive, blackletter, bubble and small caps letters for bios and names. Copy each style with one press.",
};

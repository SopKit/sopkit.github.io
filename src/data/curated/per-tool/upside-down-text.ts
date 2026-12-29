import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn text upside down: Hello becomes ollǝH. Each letter is replaced by a sign that looks like it turned by half a circle, and the order is reversed, so you can read it when you turn the screen.

## Where the letters come from

There is no upside-down alphabet. The tool borrows signs from phonetics and other scripts: ǝ and ɹ come from the phonetic alphabet, and u serves as a turned n. For small letters, this works well. For capitals there are fewer matches, so H, I, N, O, S, X and Z stay as they are, and others are only similar. Use small letters only gives a more even picture.

Digits are the weak point. 0, 6, 8 and 9 are fine, 6 and 9 change places, and others are close at best.

## Several lines

If you turn a sheet of paper around, the last line is on top. The tool does the same. Keep the first line at the top leaves the lines in their order and turns only the text in each. Take that for a chat, where nobody turns the phone.

## Good to know

A search does not find such text, and a screen reader reads single letters or nothing at all. It is a joke for a greeting, a status line or a riddle, and not for anything others need to understand.

In a password or a user name, it causes trouble, since you cannot type the signs on a keyboard. If a sign is shown as an empty box, the font of that device has no picture for it.`,
	features: [
		"Small and capital letters, digits and punctuation",
		"Option for small letters only",
		"Keeps or turns the order of lines",
		"Question marks and brackets are turned too",
		"Text to copy, not a picture",
	],
	howToUse: {
		name: "How to write upside down",
		steps: [
			{ name: "Type the text", text: "Short texts look best." },
			{ name: "Choose the letters", text: "Switch on small letters for an even look." },
			{ name: "Press Turn upside down", text: "The turned text appears." },
			{ name: "Copy it", text: "Paste it into a chat or a post." },
		],
	},
	faqs: [
		{ question: "Can I turn it back?", answer: "Yes. Paste the turned text and run it again." },
		{ question: "Does it work on WhatsApp?", answer: "Yes, since it consists of normal Unicode characters." },
		{ question: "Why do some letters look odd?", answer: "Unicode has no turned form for them, so a similar sign is used." },
		{ question: "Can I turn Hindi text?", answer: "No. There are no turned signs for Devanagari." },
	],
	seoDescription: "Write upside down text to copy and paste. Letters, digits and punctuation are turned, with options for small letters and the order of lines.",
};

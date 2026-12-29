import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a line and this generator writes it in six kinds of bold letters that you can copy and paste into places with no bold button: a bio, a post, a chat, a video title. The letters stay bold wherever you paste them because they are different characters, not normal letters with formatting.

## The six styles

- Bold serif: 𝐍𝐨𝐰 𝐡𝐢𝐫𝐢𝐧𝐠 𝟑 𝐝𝐞𝐬𝐢𝐠𝐧𝐞𝐫𝐬
- Bold sans: 𝗡𝗼𝘄 𝗵𝗶𝗿𝗶𝗻𝗴 𝟯 𝗱𝗲𝘀𝗶𝗴𝗻𝗲𝗿𝘀
- Bold italic, serif and sans
- Bold script, which looks handwritten
- Bold blackletter, the old newspaper-title style

Bold sans is closest to the bold that apps use themselves, so it looks least out of place. Only the first two have bold digits. In the other four, numbers stay normal, and the tool lists them after "No styled version".

## Where the letters come from

Unicode, the standard behind all text on computers, added a block called Mathematical Alphanumeric Symbols in 2001 so that scientists could tell a bold x from a plain x in formulas. It holds full sets of A to Z in several weights. This page swaps each of your letters for its partner in that block. An accented letter has no partner, so é is built from a bold e plus a separate accent, which most screens join neatly.

There are no bold letters for Hindi, Arabic, Cyrillic or Chinese. Those characters are passed through unchanged.

## What it costs

- Accessibility. A blind reader may hear "mathematical bold capital N" for one letter, or silence. Keep bold to a word or two and never put a name, date or address in it.
- Length on X. Each styled letter counts as 2. "Now hiring 3 designers" uses 22 of 280 in plain letters and 41 in bold, and a post entirely in bold is full at 140 letters.
- Text messages. One bold letter switches a whole SMS from 160 characters to 70.
- Boxes. An old phone, a game or a till printer without these characters shows empty squares.

If the place you are writing in has its own bold, use that. WhatsApp turns *text* between asterisks bold, and e-mail, Word and most forums have a button. Real formatting can be read aloud, searched and removed. To undo bold characters somebody else pasted, use the fancy text to plain text converter on this site.`,
	features: [
		"Six bold styles shown at once, each with its own Copy button",
		"Bold digits in the serif and sans styles",
		"Accented letters such as é and ñ keep their accents",
		"Shows how much of a 280-character X post each version uses",
		"Names any letters or digits that have no bold version",
		"Keeps your line breaks, spaces, punctuation and emoji",
	],
	howToUse: {
		name: "How to make bold text to copy and paste",
		steps: [
			{ name: "Type your words", text: "Replace the sample in Your text. All six results change as you type." },
			{ name: "Copy one", text: "Press Copy beside the style you like." },
			{ name: "Paste and check", text: "Paste it where you need it and look at it on another phone before you publish, in case the letters show as boxes there." },
		],
	},
	faqs: [
		{ question: "How do I put bold text in an Instagram bio?", answer: "Copy a style here, open Edit profile, tap Bio and paste. Keep the 150-character limit in mind, and leave links and names in normal letters." },
		{ question: "Is this a font?", answer: "No. A font changes how a letter is drawn. These are separate characters that already look bold, so there is nothing to install." },
		{ question: "Why do some people see boxes instead of my bold text?", answer: "Their device or app has no picture for those characters. You cannot fix that from your side except by using normal letters." },
		{ question: "Can I make Hindi text bold with this?", answer: "No. Unicode has no bold Devanagari letters. Use the bold setting of the app you are writing in, if it has one." },
		{ question: "Can I use bold characters in a username?", answer: "Many sites refuse them, and people cannot type them into a search box. Use them in the display name at most." },
	],
	seoDescription: "Turn letters and numbers into Unicode bold you can copy and paste into bios and posts. Six styles, with a warning about screen readers and X length.",
};

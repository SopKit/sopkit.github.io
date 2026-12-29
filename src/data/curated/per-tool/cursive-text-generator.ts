import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a name or a greeting and copy it back in cursive: ℋ𝒶𝓅𝓅𝓎 ℬ𝒾𝓇𝓉𝒽𝒹𝒶𝓎 in the fine Script style, or 𝓗𝓪𝓹𝓹𝔂 𝓑𝓲𝓻𝓽𝓱𝓭𝓪𝔂 in Bold script. Both can be pasted into a message, a caption or a bio, with nothing to install.

## Script or Bold script?

Bold script is the safer choice. Its 52 letters were designed as one set, so they match.

Fine Script is a patchwork. Eleven of its letters, B E F H I L M R and e g o, were already in Unicode as symbols for physics and mathematics (ℒ for a Laplace transform, for instance) and were never copied into the newer set. Depending on the phone, those eleven can come out heavier, rounder or set lower than the others. "Meera" is nearly all patches: M, e and e come from the old group, r and a from the new one. Look at your own word before choosing.

## What it cannot do

- The letters do not join. Real handwriting links each letter to the next. These stand side by side, because every one is an independent symbol.
- Numbers and punctuation stay plain. There are no script digits, so a date on an invitation will look mixed.
- Other alphabets are not covered. An accent on a Latin letter is kept.

If you want joined writing for a tattoo, a logo or a printed card, use a script typeface in a design program. This site's signature maker draws a name in handwriting styles and saves it as an image.

## Be careful with names

A cursive display name looks good and is hard to use. People who want to mention you cannot type 𝓜𝓮𝓮𝓻𝓪 on a keyboard. A screen reader may say "mathematical bold script capital M" and so on through the whole name, or skip it, and an older device can show five boxes. A common compromise is a plain name followed by a short cursive word.

For X, count two for each cursive letter: Happy Birthday Meera is 20 characters in plain letters and 38 in either script.`,
	features: [
		"Two cursive styles, fine and bold",
		"Results change while you type, and each can be copied with one press",
		"Tells you which characters have no cursive form",
		"Handles accented letters such as é, ü and ñ",
		"Works on several lines, for a verse or a short invitation",
	],
	howToUse: {
		name: "How to make cursive text",
		steps: [
			{ name: "Type the words", text: "Write a name, a greeting or a few lines in Your text." },
			{ name: "Look at both styles", text: "If the letters in Script look uneven on your screen, take Bold script." },
			{ name: "Copy", text: "Press Copy beside the version you want, then paste it into your message or profile." },
		],
	},
	faqs: [
		{ question: "Can I use cursive letters in my Instagram name?", answer: "You can paste them into a display name or bio. Keep your username plain, so people can type it." },
		{ question: "Why are some cursive letters thicker than others?", answer: "In the fine Script style, eleven letters come from an older group of symbols that many typefaces draw differently. Bold script does not have this problem." },
		{ question: "Why don't the letters connect?", answer: "Each is a separate symbol made for mathematics, not part of a handwriting font. Connected letters need a real script font." },
		{ question: "Does it work with Hindi or Arabic?", answer: "No. Only the letters A to Z have cursive symbols; other scripts come out as you typed them." },
		{ question: "Is cursive text the same as italic?", answer: "No. Italic letters are slanted print letters. Cursive ones are shaped like handwriting, with loops and curled capitals." },
	],
	seoDescription: "Turn plain text into cursive letters to copy and paste, in a fine and a bold script style. See which letters may look uneven or show as boxes.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a word and the page draws it in big letters made of emoji, ready to paste into a chat. Six other styles add emoji to normal text: letter tiles, claps between words, a matching emoji after everyday words, and frames.

## Letters drawn with emoji

Every letter stands on a grid of five by five. HI in fire on white squares is five rows of eleven emoji, 55 in all:

- 🔥⬜⬜⬜🔥⬜🔥🔥🔥🔥🔥
- 🔥⬜⬜⬜🔥⬜⬜⬜🔥⬜⬜
- 🔥🔥🔥🔥🔥⬜⬜⬜🔥⬜⬜
- 🔥⬜⬜⬜🔥⬜⬜⬜🔥⬜⬜
- 🔥⬜⬜⬜🔥⬜🔥🔥🔥🔥🔥

Width is the thing that goes wrong. When a row is wider than the message bubble, the app wraps it and the letter falls apart. Two letters side by side need eleven emoji, which many phones fit at a normal text size and some do not. If a test message breaks, set Letters side by side to 1. Longer words continue below: LOVE with two in a row is LO over VE.

The background has to be an emoji too. Ordinary spaces are narrower than an emoji, and the columns would slide. A white square disappears on a white chat, a black one on a dark chat.

Letters A to Z, digits, a heart and a few signs can be drawn. Accents are dropped, so É becomes E.

## The other styles

- Letter tiles 🇭 🇮 use the regional letters that flags are made of. The space between them stays, because I and N without a space become the flag of India.
- Emoji between the words is the clapping style: Please 👏 read 👏 the 👏 pinned 👏 post 👏 first.
- Emoji for the words I use looks up common words. "Free coffee and pizza at the party tomorrow" gets five: free, coffee, pizza, party and tomorrow. Plurals are found as well. It knows everyday things, not feelings or phrases.
- Emoji at both ends, a row above and below, and emoji between the letters decorate a short line.

## Length on X

An emoji counts as two characters on X. The small HI above is already 114 of the 280 a normal post holds, and LOVE is 230. Four letters are about the most that fits.

## Think of who hears it

A screen reader says the name of every emoji. Those five rows become "fire, white large square, white large square" and so on, 55 times. Send the word in plain text as well, and keep drawings out of posts that carry real information.`,
	features: [
		"Big letters, digits and hearts drawn with any emoji you choose",
		"One to four letters side by side, to suit the width of a chat",
		"Letter tiles that do not turn into flags",
		"Emoji added after everyday words, or in place of them",
		"Clap style, line ends, frames and emoji between letters",
		"Shows the length by X's count next to the visible one",
	],
	howToUse: {
		name: "How to make text out of emoji",
		steps: [
			{ name: "Choose a Style", text: "Big letters drawn with emoji is the first one in the list." },
			{ name: "Write Your text", text: "One short word is best for big letters. Each style keeps its own text." },
			{ name: "Pick an Emoji", text: "Press one of the twelve, or type any other into the box." },
			{ name: "Copy and test", text: "Send it to yourself first. If the rows wrap, put fewer letters side by side." },
		],
	},
	faqs: [
		{ question: "Why do the big letters fall apart in WhatsApp?", answer: "The row is wider than the bubble, so it wraps. Set Letters side by side to 1, or make the text size of the phone smaller." },
		{ question: "Can I draw a whole sentence?", answer: "Up to 24 characters are drawn, five lines for each letter group. In a chat, one word is as much as people will scroll through." },
		{ question: "How do I hide the background squares?", answer: "Take the colour of the chat: white squares on a light screen, black on a dark one. People with the other setting will still see them." },
		{ question: "Why do my letter tiles become a flag?", answer: "Two of them stand next to each other without a space. Keep the space that the tool puts between them." },
		{ question: "Do the emoji look the same for everyone?", answer: "No. Each system draws its own version, so a heart on an iPhone differs from one on Windows. Squares and hearts change least." },
	],
	seoDescription: "Draw a word in big letters made of emoji, or add claps, tiles and frames to a line. Shows how wide it is for a chat and its length on X.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Small caps are letters shaped like capitals but only about as tall as a small x. This generator makes them from ordinary text so you can paste them anywhere: "Chapter One" becomes Cʜᴀᴘᴛᴇʀ Oɴᴇ, or ᴄʜᴀᴘᴛᴇʀ ᴏɴᴇ if you want every letter small.

## The two versions

Small caps, capitals kept is the classic book style. Letters you typed as capitals stay full size and the rest shrink, so names and headings keep their shape. All small caps makes no difference between the two and gives an even band of letters, which is popular in game names and channel titles.

## Borrowed letters

Unlike bold or cursive symbols, there was never a plan to encode a small-caps alphabet. Most of these characters come from phonetic writing, where ɪ, ʀ and ʜ stand for particular sounds. That origin explains the irregularities:

- X has no small capital, so x stays an ordinary x. It fits in well, because the two look alike.
- Q is shown as ǫ, an o with a tail. A real small capital Q was added to Unicode in 2018, but few typefaces have it.
- F and S (ꜰ and ꜱ) were added in 2008, later than the others. If one letter turns into a box on an old phone, it is usually one of these.
- Digits and punctuation do not change.

Because the letters are phonetic, a screen reader may pronounce them as sounds, name them one at a time or leave gaps. Use them for decoration beside plain text and not for the information itself.

## If you are laying out a document

Do not paste these characters into a report, a book or a web page. A proper small-caps setting keeps the text searchable and lets the typeface draw letters of the right weight:

- Microsoft Word: select the text and press Ctrl+Shift+K.
- CSS: font-variant: small-caps for the first version, or all-small-caps for the second.

The copied characters are for places that accept only plain text. On X some of them count as 2 and others as 1, depending on where they sit in Unicode. Chapter One takes 16 characters in the first version and 18 in the second, instead of 11.`,
	features: [
		"Classic small caps that keep your real capitals",
		"All small caps for an even look",
		"Copy buttons for both, updated as you type",
		"Keeps accents, spaces, numbers and line breaks",
		"Shows the length each version takes on X",
	],
	howToUse: {
		name: "How to make small caps to copy and paste",
		steps: [
			{ name: "Type with normal capitals", text: "Write Your text with capitals where you want full-size letters, for example at the start of names." },
			{ name: "Choose a version", text: "Small caps, capitals kept respects those capitals. All small caps ignores them." },
			{ name: "Copy it", text: "Press Copy and paste. Check the letters s, f and q on another device." },
		],
	},
	faqs: [
		{ question: "How do I type small caps on a phone?", answer: "Phone keyboards have no small-caps key. Make the text here, copy it, and paste it into the app." },
		{ question: "Why does the Q look wrong?", answer: "It is a different letter, an o with a small hook, used because most devices cannot show the real small capital Q." },
		{ question: "What is the difference between small caps and lowercase?", answer: "Small caps have the shapes of capitals, so an e looks like a tiny E. Only the height is close to lowercase." },
		{ question: "Can I use these letters in a game name?", answer: "Some games accept them and others reject anything outside the normal alphabet. Try All small caps first, and remember that friends cannot type the name to find you." },
		{ question: "Can I search for text written in small caps?", answer: "Often not. A search for the plain word may miss it, because the characters are different. Use normal letters for anything people need to find." },
	],
	seoDescription: "Make small caps to copy and paste, with real capitals kept or every letter small. Explains why Q and X look different and how to do it in Word and CSS.",
};

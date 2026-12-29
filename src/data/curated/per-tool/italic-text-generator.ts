import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page turns plain letters into slanted ones that survive copy and paste, for captions, comments and profiles where you cannot press an italic button. There are two light versions and two bold ones. Type a book title and it reads 𝑇ℎ𝑒 𝑁𝑎𝑚𝑒 𝑜𝑓 𝑡ℎ𝑒 𝑅𝑜𝑠𝑒 in the serif style and 𝘛𝘩𝘦 𝘕𝘢𝘮𝘦 𝘰𝘧 𝘵𝘩𝘦 𝘙𝘰𝘴𝘦 in the sans style.

## Which one to pick

Italic sans matches the plain, stroke-free letters that most apps use, so it sits quietly in a sentence. Italic serif looks like print and suits a quotation or a title standing on its own. The two bold italics are louder and are better for one word than for a line.

## The odd h, and other gaps

Mathematicians had already been given an italic h, as the symbol for the Planck constant, before the rest of the alphabet arrived in Unicode. The place where the new h would have gone was left empty, and the older ℎ is used instead. In some typefaces it has a slightly different slope or weight from its neighbours. If that bothers you, choose a sans style, where all 52 letters belong to one set.

Italic digits do not exist at all. In "Room 101" the word leans and the number stands straight. Accents are kept, so "café" works, while Greek, Cyrillic, Devanagari and other alphabets are not changed.

## When to use real italics

Italic is mostly used for meaning: the title of a film, a foreign word, the one word you would stress when speaking. With these characters that meaning reaches people who can see it and is lost on people who listen. Speech software may announce each letter as "mathematical italic small a", or say nothing. So ask yourself whether the sentence still makes sense if the italic part is missing. If it does not, put the words in quotation marks and leave them plain.

Several apps can do it properly. In WhatsApp, underscores around _text_ make it italic. Markdown, used by Reddit, Discord and GitHub, takes *text* between single asterisks. Documents and e-mail have Ctrl+I, or Cmd+I on a Mac.

One practical note for X: The Name of the Rose is 20 characters in plain letters and 36 in italic, because every slanted letter is counted twice and the four spaces once.`,
	features: [
		"Italic serif and italic sans, plus a bold version of each",
		"One Copy button for each result",
		"Accents stay on the right letter",
		"Lists digits and letters that could not be slanted",
		"X length for every version, so you see a caption getting too long",
	],
	howToUse: {
		name: "How to write italic text for a post or bio",
		steps: [
			{ name: "Enter the words", text: "Type only the part that should lean in Your text, for example a title." },
			{ name: "Compare the four results", text: "Italic sans blends in with most apps. Italic serif stands out more." },
			{ name: "Copy and paste", text: "Press Copy next to one and paste it into your sentence." },
		],
	},
	faqs: [
		{ question: "Why are the numbers not italic?", answer: "Unicode has bold digits but no italic ones, so no generator of this kind can make them." },
		{ question: "Why does the letter h look different?", answer: "It is the Planck constant symbol, which Unicode uses as the italic h. Some typefaces draw it a little differently from the other letters." },
		{ question: "How do I get italics in WhatsApp?", answer: "Type an underscore before and after the words. That is real formatting, so it is better there than copied symbols." },
		{ question: "Will italic characters work in an email subject line?", answer: "Usually they appear, but some mail programs show boxes and spam filters may distrust them. Plain words are safer." },
		{ question: "Can I turn italic characters back into normal ones?", answer: "Yes, paste them into the fancy text to plain text page on this site." },
	],
	seoDescription: "Make italic letters you can copy and paste into captions and bios, in serif, sans and bold. Numbers stay upright, because Unicode has no italic digits.",
};

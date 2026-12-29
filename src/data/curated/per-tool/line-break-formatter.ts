import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste a caption and copy it back with paragraphs that stay apart on Instagram. The tool removes the spaces that make an app drop a line break, turns rows of dots into real gaps, and moves loose hashtags to the last line.

## Why gaps disappear

Two things cause it. The first is a space after the last word of a line. You cannot see it, and phone keyboards add one after every suggested word. The second is an empty line that holds nothing, which some versions of the app and most bio fields squeeze together.

The page deals with both. It trims every line, and it puts one invisible sign on each empty line, a braille pattern without dots. To the app the line is no longer empty; to the reader it looks blank.

## An example

This text went in, with a space at the end of three lines, three empty lines in a row and two lines with a dot:

- Three years, one tiny kitchen and a lot of burnt toast.
- Today the café opens. #cafe #lisbon
- Come and say hello before ten, the first coffee is on us.

The result has the same three sentences as three paragraphs with one gap each. The dots are gone, and "#cafe #lisbon" stands alone at the bottom. Under it the page counts 155 of Instagram's 2,200 characters. The invisible signs are part of that number.

## When to leave the invisible sign out

LinkedIn, Threads, X and Facebook keep empty lines as they are, so switch the option off for them. The sign has two small costs. A screen reader may announce it, and somebody who copies your text gets it too. For a post without empty lines it makes no difference at all.

## Hashtags inside a sentence

Only hashtags at the end of a line are moved. In "We love #lisbon in the rain" the hashtag is a word of the sentence, and taking it out would leave a hole, so it stays. If you choose Take them out, the same rule applies.

## One paragraph for each sentence

People on LinkedIn often write one sentence per paragraph, because it is easy to scan on a phone. The check box does that in one step. Read the result once more: it splits after a full stop, a question mark or an exclamation mark that is followed by a capital letter, so "Dr. Silva" can be split by mistake. In a long post, a few paragraphs of two or three sentences read better than thirty single lines.

## Paste it directly

Copy here and paste in the app. A stop in Notes or in a mail program may add the spaces again.`,
	features: [
		"Keeps empty lines open with one invisible character",
		"Removes spaces at line ends and tells you how many there were",
		"Replaces dots and dashes used as spacers",
		"Moves or removes hashtags without breaking a sentence",
		"Shortens several empty lines to one, or keeps them",
		"Counts the result for Instagram and LinkedIn",
	],
	howToUse: {
		name: "How to add line breaks to an Instagram caption",
		steps: [
			{ name: "Paste Your caption", text: "Write normal paragraphs with an empty line between them." },
			{ name: "Check the first option", text: "Hold empty lines open is on. Turn it off for LinkedIn, Threads and X." },
			{ name: "Decide about the hashtags", text: "Move to the last line, leave them, or take them out." },
			{ name: "Copy and paste", text: "Press Copy under Ready to paste and paste straight into the app." },
		],
	},
	faqs: [
		{ question: "Does it work in an Instagram bio?", answer: "Yes, and bios need it most. Every gap uses two of the 150 characters, one for the sign and one for the line break." },
		{ question: "Why do people put dots between paragraphs?", answer: "It was the usual trick to stop the app from closing the gap. The invisible sign does the same without marks on the screen, and this page replaces such dots for you." },
		{ question: "Can I still edit the caption after posting?", answer: "Yes. Do not delete the empty lines while you edit, because the invisible sign goes with them." },
		{ question: "Can it make bold or italic text?", answer: "No. It only changes spacing. Styled letters come from the fancy text generator, and they are hard for screen readers." },
		{ question: "Does the invisible character harm my reach?", answer: "We know of no statement from Instagram about it. It is an ordinary Unicode sign and is not treated as a link or a hashtag." },
	],
	seoDescription: "Keep paragraphs apart in Instagram captions and bios. Removes hidden spaces, holds empty lines open and moves hashtags to the last line.",
};

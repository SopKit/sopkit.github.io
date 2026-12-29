import type { ManualToolContent } from "../../tool-manual-content";

// 100 characters, no < or >: support.google.com/youtube/answer/57407 and the videos resource at developers.google.com/youtube/v3/docs/videos
export const content: ManualToolContent = {
	whatItIs: `A YouTube title can have 100 characters, spaces included, and YouTube does not save a longer one. This page counts your title while you type, shows which words are cut off in four places where titles appear, and writes the title in five styles of capital letters.

## Saved is not the same as visible

The title "how i fixed a leaking tap in ten minutes without calling a plumber (and what NOT to do)" has 87 characters, so YouTube accepts it with 13 to spare. Most lists show two lines and end with three dots. In our preview the home feed of a phone loses "NOT to do)". Next to a playing video, "(and what NOT to do)" is gone, and on the end screen "a plumber" goes with it.

The part that is always visible is "how i fixed a leaking tap in ten minutes". That is the title most people read, and here it works alone. If yours only makes sense with its last words, turn it around.

There is no single number that is safe everywhere, because letters have different widths: "Illicit" is far narrower than "Mammoth". Under 50 characters, little is lost in most places. The preview is an estimate. It uses the font of this site, and YouTube changes its pages without telling anybody.

## Capital letters

The same title in the style of the Associated Press reads "How I Fixed a Leaking Tap in Ten Minutes Without Calling a Plumber (and What NOT to Do)". Small words such as a, in and to stay small, except at the start and the end. NOT was written in capitals on purpose, so it is kept.

Names with their own spelling are kept too. "what NASA got wrong about the iPhone camera" becomes "What NASA Got Wrong About the iPhone Camera", where many converters write Nasa and Iphone. The page knows common short forms and leaves words you typed with inner capitals alone. Check rare names yourself.

Sentence case looks calmer and is easier to read in a long title. All capitals take more width, so the title is cut earlier, and screen readers sometimes spell such words letter by letter.

Whatever you choose, use the same style for the whole channel. A row of videos looks tidy when the titles agree.

## What else is checked

- The signs < and > are not allowed in a title.
- Emoji can count as more than one character, and the page warns when that could take you over 100.
- Hashtags use up title space. In the description they work just as well.
- Two spaces in a row, which are easy to miss.`,
	features: [
		"Counts against YouTube's 100 characters while you type",
		"Shows which words are lost in four places",
		"Five styles of capitals, each with a Use and a Copy button",
		"Keeps NASA, DIY, iPhone and words stressed in capitals",
		"Never shortens a pasted title without telling you",
		"Finds signs that YouTube refuses",
	],
	howToUse: {
		name: "How to check a YouTube title",
		steps: [
			{ name: "Enter the Video title", text: "The number under the box shows how many characters are left." },
			{ name: "Look at Where it is cut", text: "Red text is what people do not see in that place. Move important words forward." },
			{ name: "Choose the Capital letters", text: "Press Use to put a version into the box, or Copy to take it with you." },
		],
	},
	faqs: [
		{ question: "What is the maximum length of a YouTube title?", answer: "100 characters. Spaces, punctuation and hashtags count." },
		{ question: "How long should a title be?", answer: "Long enough to say what the video gives, with the important words in the first 40 to 50 characters. There is no official best length." },
		{ question: "Should YouTube titles be in title case?", answer: "Both styles are common. Title case stands out a little more, sentence case is easier to read. Being consistent matters more." },
		{ question: "Do Shorts have another limit?", answer: "No, also 100. The title lies over the picture there, so shorter is better." },
		{ question: "Can I change a title after publishing?", answer: "Yes, at any time in YouTube Studio. The address and the views of the video stay the same." },
		{ question: "Why are my brand's capitals wrong?", answer: "The page knows common short forms and not every name. Type the name with its own capitals first, or correct it after pressing Use." },
	],
	seoDescription: "Count a YouTube title against the 100 character limit, see where it is cut off, and convert it to title case or sentence case.",
};

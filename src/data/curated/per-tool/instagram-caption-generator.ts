import type { ManualToolContent } from "../../tool-manual-content";

// Caption length: developers.facebook.com, Instagram Platform, ig-user/media. Five hashtags: press reports, December 2025.
export const content: ManualToolContent = {
	whatItIs: `Say what the photo shows, what it does not show and what you think about it, and the page sets those words as captions in up to eleven layouts, six short and five long. Every word that says something is yours. No AI writes for you, so you will not get a sunset quote that thousands of other people have already posted.

## Why the second box matters most

The picture already says what it shows. A caption is worth reading when it adds what a viewer cannot see. For a photo of a bowl of tomatoes we entered:

- What it shows: Last tomatoes of the year
- What nobody can see in it: The slugs ate the first forty plants
- What you think about it: Plant more than you need
- Question: What did your garden teach you?

"Just the scene" gives one line, "Last tomatoes of the year. 🍅" and the hashtags, 63 characters in all. "What you do not see" makes this of the same facts, 196 characters long:

- What you see: last tomatoes of the year.
- What you do not see: the slugs ate the first forty plants.
- Plant more than you need. 🍅
- What did your garden teach you?
- #Allotment #GrowYourOwn #Tomatoes

## Short or long

Short captions suit a strong picture, a series of photos and stories that are already told in the image. Long ones suit a lesson, a mistake or news. Instagram folds a caption after the first line or two, so in a long one the opening line has to earn the tap. "Ending first" and "Question first" change that line without changing the facts.

If you sell something or invite people, fill in What to do next. That opens the "News or offer" layout, which puts it directly under the first line and adds the place.

## Hashtags

Up to five are used, since Instagram said in December 2025 that a post or reel takes no more. If you type more than that, the first five go into the captions and the page tells you which are left over. "grow your own" becomes #GrowYourOwn, with capitals that a screen reader can pronounce.

## Before you post

- Read it aloud. Join two sentences or drop one if it sounds like a form.
- Ask one question that can be answered in five words, or none. "Thoughts?" gets silence.
- Say what is in the photo somewhere, for people who cannot see it, or write alternative text in the advanced settings.
- Tick the paid partnership label when a brand gave you something. A hashtag does not replace it.`,
	features: [
		"Six short and five long layouts",
		"Uses your own sentences and adds no claims",
		"A layout appears only when the boxes it needs are filled",
		"At most five hashtags, with the spare ones shown",
		"Paragraph breaks that are copied with the text",
		"Counts every caption against 2,200 characters",
	],
	howToUse: {
		name: "How to write a caption for a photo",
		steps: [
			{ name: "Clear the form", text: "Remove the example, then fill in What it shows." },
			{ name: "Add what nobody can see in it", text: "How it happened, what went wrong or what it cost. This opens the long layouts." },
			{ name: "Switch between One line and With a story", text: "The two tabs above the captions hold the short and the long layouts." },
			{ name: "Copy", text: "Paste it into Instagram and change one sentence so it sounds like you." },
		],
	},
	faqs: [
		{ question: "How long can an Instagram caption be?", answer: "2,200 characters, hashtags and emoji included. Only the first line or two shows until somebody taps more." },
		{ question: "Does it look at my photo?", answer: "No. There is no upload. The page only knows what you write about the picture." },
		{ question: "Can I use the captions for a business?", answer: "Yes, they consist of your own words. Use What to do next for the date, the price or where to order." },
		{ question: "My line breaks vanish after posting. What helps?", answer: "Run the caption through the line break generator. It holds the empty lines open with an invisible character." },
		{ question: "Should hashtags go in the caption or in a comment?", answer: "In the caption they are part of the post from the first second. A comment keeps the caption shorter but adds a step." },
	],
	seoDescription: "Write Instagram captions from your own details: what the photo shows and what it hides. Eleven layouts, five hashtags at most, no AI.",
};

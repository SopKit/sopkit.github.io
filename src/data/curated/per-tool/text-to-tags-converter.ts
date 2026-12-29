import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste a description, an article or a product text and get a list of tags drawn from its own words, ready for YouTube, a blog, a shop or a photo site. Phrases that you repeat come first, then the words that carry the subject.

## How tags are chosen

The tool counts words and groups of two or three words, and leaves out the small ones such as the, and or with. A phrase that occurs twice ranks above a single word, because "whole wheat bread" is a better tag than "whole". Nothing is invented: if a term is not in your text, it will not be in the list. Add such terms yourself under Add your own tag.

Hindi and other scripts work too. For "हिन्दी भाषा सीखें हिन्दी भाषा" the first tag is हिन्दी भाषा, found twice, followed by भाषा सीखें.

## Fitting the list to a website

Sites want tags in different forms, so you can set the form once for the whole list.

- YouTube: commas between tags, words with a space. The box for tags takes 500 characters in all, and the page counts them for you.
- Instagram, LinkedIn, X: no space inside a tag, and # in front. Type # into Mark before each tag.
- WordPress: commas, words with a space.
- Etsy: 13 tags with up to 20 letters each. Choose Up to 15 and drop the weakest two.
- File names and stock photo sites: small letters, joined with a hyphen.

## Editing

Every tag is a button. Press one to leave it out and press again to bring it back. Reading the list once is worth the time: a counting method cannot know that "click here" is not a subject.

## What tags do not do

YouTube says that tags play a minimal role in how videos are found, and that title, thumbnail and description matter more. Tags are mainly useful when a name is often misspelt. For web pages, Google has ignored the keywords meta tag since 2009, so do not expect a list like this to change a ranking. Tags on a blog help readers move between related posts, and that is reason enough to keep them few and consistent.`,
	features: [
		"Finds repeated phrases as well as single words",
		"Four ways to join words: space, hyphen, underscore or together",
		"Optional sign in front, such as # for hashtags",
		"Tags can be switched off, brought back or added by hand",
		"Counts the characters against YouTube's limit of 500",
	],
	howToUse: {
		name: "How to turn a text into tags",
		steps: [
			{ name: "Paste the text", text: "A paragraph is enough, a full article gives better results." },
			{ name: "Set number and form", text: "Choose Number of tags, Tags of two words, Letters and Between tags." },
			{ name: "Tidy the list", text: "Under Tags found, press the ones that do not fit. Use Add your own tag for names the text does not mention." },
			{ name: "Copy", text: "Press Copy tags and paste them into the tag field." },
		],
	},
	faqs: [
		{ question: "Does it make HTML meta tags?", answer: "No. It makes keyword tags for videos, posts and products. Title, description and Open Graph tags for a web page come from a meta tag generator." },
		{ question: "How many tags should I use?", answer: "Follow the site: Etsy allows 13, YouTube 500 characters. On a blog three to five tags that you use again are more helpful than twenty that occur once." },
		{ question: "Can I get hashtags from my caption?", answer: "Yes. Type # into Mark before each tag, choose the form without spaces, and set the separator to a space." },
		{ question: "Why is an important word missing?", answer: "It is probably mentioned only once in a long text. Raise the number of tags or add it by hand." },
	],
	seoDescription: "Turn a text into a list of tags for YouTube, blogs, shops or hashtags. Repeated phrases come first; pick, add and format them, then copy.",
};

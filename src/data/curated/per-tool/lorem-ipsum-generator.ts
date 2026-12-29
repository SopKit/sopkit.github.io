import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/lorem-ipsum-generator.test.ts. History: en.wikipedia.org/wiki/Lorem_ipsum
export const content: ManualToolContent = {
	whatItIs: `Placeholder text for a layout, in the amount you need: 1 to 100 paragraphs, up to 500 sentences, up to 10,000 words or exactly as many characters as a field allows. The word and character counts are shown above the result.

## Amounts that are exact

Ask for 100 words and you get 100, starting with "Lorem ipsum dolor sit amet, consectetur adipiscing elit"; that sample is 662 characters long. Ask for 160 characters and the text stops at character 160, in the middle of a word if necessary. This is meant for testing limits: a text message, a page description, a database column. If you need whole sentences, count in sentences instead.

Paragraphs have four to seven sentences each and come to about 55 words on average. The classic passage itself is 69 words and 445 characters.

## Settings

- Start with "Lorem ipsum dolor sit amet" keeps the familiar opening. Switch it off when several boxes on one page should not all begin the same way.
- Add HTML p tags puts each paragraph between an opening and a closing tag, ready for a template or a content system.
- New text makes another random version with the same settings. No word is ever placed directly after itself.

## Where the words come from

The text looks like Latin because it nearly is. It is a mangled piece of "De finibus bonorum et malorum", a work on ethics that Cicero wrote in the first century BC. The first two words are the rest of "dolorem ipsum", which means "pain itself". Transfer sheets by the company Letraset spread it among designers from the 1960s, and the page layout program Aldus PageMaker carried it over to computers in 1985.

This generator uses the 63 different words of the standard passage and mixes them into new sentences. The result has no meaning and is not correct Latin.

## When not to use it

Dummy text hides problems that real text shows. Its words are fairly short, so a German compound or a long product name may still break your layout. It also has no figures, no links and no headings. For anything that depends on content, such as a price table or a sign-up form, use realistic sample data early on.

Before you publish, search your site for "lorem". Forgotten filler is still filler to visitors and search engines.`,
	features: [
		"Count in paragraphs, sentences, words or characters",
		"Exact word and character amounts",
		"Optional classic opening",
		"Optional HTML p tags around each paragraph",
		"New random text with one click",
		"Copy or download as .txt or .html",
	],
	howToUse: {
		name: "How to generate lorem ipsum",
		steps: [
			{ name: "Choose the unit", text: "Under Count in, pick Paragraphs, Sentences, Words or Characters." },
			{ name: "Enter the amount", text: "Type the number. The text below changes at once." },
			{ name: "Adjust it", text: "Switch the classic opening or the HTML tags on or off, and press New text for another version." },
			{ name: "Copy it", text: "Press Copy and paste it into your design." },
		],
	},
	faqs: [
		{ question: "What does lorem ipsum mean?", answer: "Nothing as it stands. It is cut from the Latin \"dolorem ipsum\", which means \"pain itself\", in a text by Cicero." },
		{ question: "How many words are in a standard lorem ipsum paragraph?", answer: "The well-known passage from \"Lorem ipsum\" to \"laborum\" has 69 words and 445 characters with spaces." },
		{ question: "Can I use the text in commercial work?", answer: "Yes. The source is more than 2,000 years old, and the sentences made here are random combinations of its words." },
		{ question: "How do I get exactly 160 or 280 characters?", answer: "Set Count in to Characters and type the number. Spaces and punctuation are included in the count." },
		{ question: "Does Microsoft Word have lorem ipsum built in?", answer: "Yes. Type =lorem(3,5) on an empty line and press Enter for three paragraphs of five sentences." },
	],
	seoDescription: "Generate lorem ipsum by paragraphs, sentences, words or an exact number of characters, up to 50,000. Optional classic opening and HTML tags.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/slug-to-text-converter.test.ts.
export const content: ManualToolContent = {
	whatItIs: `A slug is the readable end of a web address, such as how-to-brew-a-cup-of-tea. This converter turns it back into words: hyphens and underscores become spaces, and the capitals are set in the style you choose. You can paste a whole list, one per line, and complete addresses work as well.

## Four styles, two lines

The box starts with a plain slug and a full address, https://example.com/blog/summer_sale-2026/?ref=mail.

- Title Case: How To Brew A Cup Of Tea, and Summer Sale 2026
- Sentence case: How to brew a cup of tea, and Summer sale 2026
- lower case: how to brew a cup of tea, and summer sale 2026
- UPPER CASE: HOW TO BREW A CUP OF TEA, and SUMMER SALE 2026

From an address only the last part is used. The site name, the folders and everything after a question mark or # are dropped, and so is an ending such as .html or .php. For Title Case there is a switch that keeps short words small, giving How to Brew a Cup of Tea.

## What a slug has lost

Making a slug throws information away, and no converter can bring it back. Read through the results with this in mind:

- Apostrophes and punctuation: wont-turn-on becomes Wont Turn On, not Won't Turn On.
- Special capitals: iphone-15 becomes Iphone 15 and us-visa-faq becomes Us Visa Faq.
- Real hyphens: a slug for "e-mail" reads E Mail.
- Accents, if the site removed them. Cafe stays Cafe.

## Slugs in other languages

Browsers often copy an address with letters outside English as codes that start with a percent sign. They are decoded first, so a slug that arrives as %E0%A4%9A and so on comes out as चाय की दुकान. If the code is broken, for example because the address was cut off, the text is left as it is instead of failing.

## When this saves time

A sitemap or an analytics export has hundreds of addresses and no titles. Copy the column with the addresses, paste it here and put the result in the next column; empty lines are kept, so the rows still line up. Other uses are first drafts of link text, image descriptions from file names, and page titles after a move to a new system.

Going the other way, from a title to an address, is the job of the URL slug generator.`,
	features: [
		"Converts a whole list, one slug per line, and keeps the rows in step",
		"Reads complete web addresses and uses only the last part",
		"Title Case, Sentence case, lower case and UPPER CASE",
		"Optional small words (a, of, the, to) in Title Case",
		"Decodes percent-encoded slugs in Hindi and other scripts",
		"Removes .html, .php and similar endings",
	],
	howToUse: {
		name: "How to convert a slug to text",
		steps: [
			{ name: "Paste the slugs", text: "Put one slug or web address on each line of Slugs or URLs." },
			{ name: "Pick the capitals", text: "Choose a style under Capital letters. For headlines, also try Keep a, of, the, to… small." },
			{ name: "Correct the names", text: "Fix brand names and abbreviations in the result by hand; the slug does not say how they are written." },
			{ name: "Copy", text: "Press Copy and paste the titles into your sheet or page." },
		],
	},
	faqs: [
		{ question: "Can I paste full URLs?", answer: "Yes. The part after the last slash is converted, without any ?tracking or #section at the end." },
		{ question: "Why does it write Iphone instead of iPhone?", answer: "A slug has only small letters, so the original spelling is gone. Names with unusual capitals need a manual fix." },
		{ question: "Does it work with underscores?", answer: "Yes. Hyphens and underscores are both treated as spaces, even mixed in one slug." },
		{ question: "Can it convert image file names?", answer: "Yes for the words, but endings such as .jpg are not removed. Only page endings like .html are." },
		{ question: "How do I do this in Excel or Google Sheets?", answer: "The formula =PROPER(SUBSTITUTE(A1,\"-\",\" \")) handles a plain slug with hyphens. It does not take the last part of an address or decode percent signs." },
	],
	seoDescription: "Turn URL slugs or whole web addresses back into readable titles, one per line. Four letter styles; Hindi and other encoded slugs are decoded.",
};

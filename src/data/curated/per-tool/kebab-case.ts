import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This converter writes text in kebab-case: small letters, with a single hyphen between words. "Primary Button" becomes primary-button and backgroundColor becomes background-color. Put each name on its own line to convert a list.

## Where hyphens are the rule

- CSS properties and, by convention, class names. The property you call backgroundColor in JavaScript is background-color in a stylesheet.
- HTML data attributes. data-user-id in the page is read as dataset.userId in a script.
- Custom elements, whose names must contain a hyphen and no capital letters.
- Web addresses. Google's advice on URLs is to separate words with hyphens rather than underscores.
- npm package names, Git branches and file names, mostly by habit. Small letters avoid trouble when a project moves between Windows, which ignores case in file names, and Linux, which does not.

It does not work for variables. JavaScript and Python read user-id as user minus id.

## Example

These four lines are on the page when you open it:

- Primary Button gives primary-button
- backgroundColor gives background-color
- parseHTMLString gives parse-html-string
- Café Menü 2026 gives cafe-menu-2026

The last one loses its accents because Remove accents starts switched on. Without it you get café-menü-2026, which is legal in a stylesheet but appears percent-encoded in some web addresses.

## Numbers: h2 or h-2?

Tools disagree here. By default digits stay with the letters in front, so version2Update gives version2-update. The JavaScript library Lodash would write version-2-update. Turn on Hyphen before and after numbers to get that form, and be consistent, because .col2 and .col-2 are different classes.

## What gets removed

Everything that is not a letter or a digit acts as a gap, and gaps never pile up: "Hero -- Section (dark)" gives hero-section-dark. Hyphens at the ends go too, so the two at the front of a CSS variable such as --main-color must be typed back. An apostrophe is the exception. It vanishes without leaving a gap, which is why "don't stop" is dont-stop.

For the address of an article, the URL slug generator on this site is made for whole headlines. This page is better for lists of names.`,
	features: [
		"Reads camelCase, PascalCase, snake_case and ordinary phrases",
		"Converts a list in one step, keeping the order and any empty lines",
		"Turns é, ü, ß and ø into plain letters, or keeps them if you prefer",
		"Optional hyphen around numbers, for names like version-2",
		"Never leaves double hyphens or hyphens at the ends",
	],
	howToUse: {
		name: "How to convert text to kebab-case",
		steps: [
			{ name: "Enter the names", text: "Type or paste into Names or phrases, one per line." },
			{ name: "Set the options", text: "Decide on Hyphen before and after numbers and Remove accents. Both apply to the whole list." },
			{ name: "Copy the list", text: "Press Copy result and paste it into your stylesheet, router or folder." },
		],
	},
	faqs: [
		{ question: "What is kebab-case?", answer: "A way of writing names in small letters with hyphens between the words, like pieces on a skewer. It is also called dash case." },
		{ question: "What is the difference between kebab-case and snake_case?", answer: "The separator. kebab-case uses hyphens and suits web addresses and CSS; snake_case uses underscores and suits Python and SQL, where a hyphen means minus." },
		{ question: "Can I use kebab-case for a JavaScript variable?", answer: "No, the hyphen is read as subtraction. It is fine as an object key if you put it in quotes." },
		{ question: "How do I convert camelCase to kebab-case?", answer: "Paste the names as they are. A hyphen goes in before each capital that starts a word, and all letters become small." },
		{ question: "Does it handle acronyms?", answer: "Yes. parseHTMLString gives parse-html-string, with the acronym kept in one piece." },
	],
	seoDescription: "Convert phrases, camelCase or snake_case names to kebab-case for CSS classes, URLs and files. One name per line, with accents removed if you like.",
};

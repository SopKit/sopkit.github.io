import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a phrase, or a name in any other style, and this converter writes it in camelCase: words joined with no spaces, the first in small letters and every later one starting with a capital. "first name" becomes firstName. It takes a whole list, one name per line, so you can rename the columns of a table in one go.

Switch the tab at the top to PascalCase and the first letter becomes a capital as well, which is the convention for classes, types and React components.

## What it can read

The four lines on the page when it opens are in four different styles:

- first name gives firstName
- user_id gives userId
- parseHTMLString gives parseHtmlString
- order-total-inr gives orderTotalInr

## The acronym question

Should it be parseHtmlString or parseHTMLString? Both are in use. Google's Java style guide treats an acronym as a normal word, so "XML HTTP request" becomes XmlHttpRequest for a class. The web platform itself is inconsistent, with XMLHttpRequest and innerHTML in the same browser. By default the tool follows the first style, because the joints stay visible when two acronyms meet.

Keep acronyms in capitals switches to the other style. Two details about it:

- The first word is always small in camelCase, so HTMLParser gives htmlParser either way.
- A name that is all capitals, such as USER_ID, gives userId. Nothing in it shows that ID is an acronym and USER is not.

## Numbers

Digits normally stay attached to the letters before them, so utf8Encoder stays in one piece. Treat a number as its own word makes a break on both sides, which matters when letters follow: "top 10list" gives top10list by default and top10List with the option on.

## Will the name work in code?

The result is checked against two JavaScript rules, and a line under the boxes says if a name breaks one. A variable cannot start with a digit, so "2nd place" gives 2ndPlace with a warning. It also cannot be a reserved word: "class" and "new" are flagged. Accented letters are allowed in JavaScript names but are awkward to type for others on the team, and Remove accents turns é into e.

## Limits

Paste names, not code. A line such as "user_id": 5 becomes userId5, because quotes, colons and spaces are only seen as gaps. A leading underscore or dollar sign is dropped. Brand names with a capital inside are split like any other name, so GitHub Actions gives gitHubActions.`,
	features: [
		"Converts spaces, snake_case, kebab-case, dots and slashes to camelCase, one name per line",
		"PascalCase on a second tab, using the same list",
		"Choice between parseHtmlString and parseHTMLString",
		"Optional break around numbers and optional removal of accents",
		"Warns about names that start with a digit or are reserved words in JavaScript",
		"Drops apostrophes instead of splitting on them: don't stop gives dontStop",
	],
	howToUse: {
		name: "How to convert text to camelCase",
		steps: [
			{ name: "Paste your names", text: "Put them in Names or phrases, one per line. They can be in different styles." },
			{ name: "Choose the first letter", text: "Stay on camelCase, or open the PascalCase tab for class and component names." },
			{ name: "Match your team's style", text: "Under Options, turn on Keep acronyms in capitals if your code uses names like userID." },
			{ name: "Copy", text: "Read any warning under the boxes, then press Copy result." },
		],
	},
	faqs: [
		{ question: "What is camelCase used for?", answer: "Variables, functions and object keys in JavaScript, TypeScript and Java, and keys in many JSON interfaces." },
		{ question: "How do I turn snake_case into camelCase?", answer: "Paste the snake_case names and copy the result. Underscores are treated as word breaks, so order_total_inr becomes orderTotalInr." },
		{ question: "Is it userId or userID?", answer: "Both are valid. userId matches Google's Java style guide; choose one and use it everywhere, because names in code are case sensitive." },
		{ question: "Why is it called camel case?", answer: "The capitals in the middle stand up like the humps of a camel." },
		{ question: "Can I convert the keys of a JSON file?", answer: "Not directly. Copy the key names into a list, convert them, and replace them in your editor." },
	],
	seoDescription: "Convert words, snake_case or kebab-case names to camelCase or PascalCase, one per line, and see which ones JavaScript will not accept.",
};

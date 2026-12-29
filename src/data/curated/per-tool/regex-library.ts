import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Twenty-three regular expressions for things people check every day, each with text it accepts and text it refuses. Pick one, look at the examples and copy the pattern.

## What is in the list

- Web: email address, web address, IPv4 address, hex colour, UUID, slug, HTML tag, file ending
- Dates and numbers: 2026-01-31, 31/01/2026, time in 24 hours, whole and decimal numbers, numbers with thousands separators, semantic version
- India: mobile number, PIN code and PAN
- Elsewhere: international phone number (E.164) and US ZIP code
- Text repair: a repeated word, spaces at the end of a line
- A strong password rule

## A pattern checks the form, not the truth

The PAN pattern asks for five letters, four digits and one letter, and checks that the fourth letter is one of the ten codes for the kind of holder. A number of that form can still belong to nobody. The email pattern is the rule that browsers use for email fields, plus a dot in the domain. It accepts ada.lovelace+news@example.co.uk and refuses "ada @example.com", but only a message can prove that a mailbox exists. The date pattern refuses month 13. Depending on the pattern, 31 February may pass, so let a date function have the last word.

## Why these are longer than usual

Short patterns from forums often fail at the edge. \\d+\\.\\d+\\.\\d+\\.\\d+ accepts 999.1.1.1 as an address. .+@.+ accepts two at signs. Very strict ones have the opposite fault and turn real customers away, for example those with a new domain ending or a plus sign in their address.

## Using one in your code

Every pattern stands between ^ and $ if it is meant for a whole field. Remove both signs to search inside a longer text. In JavaScript you can write it between slashes. In Python use a raw string, r"...". In JSON and in Java, double every backslash.`,
	features: [
		"23 patterns for web, numbers, dates and Indian documents",
		"Accepted and refused examples for each one",
		"A sentence on what the pattern cannot know",
		"Written for JavaScript, most work unchanged in Python, PHP and Java",
		"No searching: the result changes as soon as you pick another entry",
	],
	howToUse: {
		name: "How to use a ready-made pattern",
		steps: [
			{ name: "Choose the subject", text: "Open Pattern and pick an entry." },
			{ name: "Read the examples", text: "Compare what matches and what does not with your own data." },
			{ name: "Copy it", text: "Copy the first line." },
			{ name: "Test it", text: "Paste it into the regex tester with real text before you use it." },
		],
	},
	faqs: [
		{ question: "What is a good regex for email?", answer: "The first entry. It is the rule browsers use plus a required dot in the domain. Anything stricter refuses real addresses." },
		{ question: "What is the regex for an Indian mobile number?", answer: "Ten digits that begin with 6, 7, 8 or 9, with an optional +91 or 0 in front. The entry Indian mobile number shows the exact pattern." },
		{ question: "Can I use these in HTML forms?", answer: "Yes, in the pattern attribute. You can leave out ^ and $ there, because the browser always compares the whole field." },
		{ question: "Is a password rule a good idea?", answer: "Length protects more than special signs. If you use the pattern, allow long phrases too." },
	],
	seoDescription: "Copy tested regex patterns for email, URL, dates, IPv4, UUID, PAN, PIN code, phone numbers and more, each with examples that match and that do not.",
};

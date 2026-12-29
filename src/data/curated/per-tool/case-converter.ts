import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This case converter rewrites text in 13 letter cases: six for ordinary writing and seven for names in code. Type or paste on the left, press a case, and the result appears on the right. Your original stays untouched, so you can try one case after another without pasting again.

## Cases for writing

- UPPER CASE and lower case change every letter.
- Title Case gives every word a capital, including short ones such as "of" and "the".
- Sentence case gives a capital to the first word of each sentence, the word I, weekdays and most month names.
- aLtErNaTiNg goes small, capital, small, counting spaces too.
- InVeRsE cAsE swaps capitals and small letters, which repairs text typed with Caps Lock on.

Title Case and Sentence case leave NASA and iPhone as they are when the rest of the text is in ordinary letters. If the text is mostly capitals, nothing marks an acronym as special, so it is lowered with the rest.

## Cases for code

Put one name on each line. "Total order value" becomes:

- camelCase: totalOrderValue, usual for variables in JavaScript and Java
- PascalCase: TotalOrderValue, for classes and React components
- snake_case: total_order_value, for Python names and SQL columns
- kebab-case: total-order-value, for CSS classes and web addresses
- CONSTANT_CASE: TOTAL_ORDER_VALUE, for constants and environment variables
- dot.case: total.order.value, for settings keys
- path/case: total/order/value, for folders and routes

The input does not have to be separate words. The tool finds the joints in names that are already in another style, so you can go straight from snake_case to PascalCase.

## How words are found

Paste these four lines and choose snake_case:

- parseHTMLString gives parse_html_string. In a run of capitals, the last one starts the next word.
- userIDs gives user_ids. A small s after an acronym is read as a plural.
- utf8Encoder gives utf8_encoder. Digits stay with the letters before them.
- café au lait gives café_au_lait. Accents are kept, and so are the vowel signs of Hindi and similar scripts.

Apostrophes disappear, so "don't stop" is dont_stop and not don_t_stop. All other punctuation is treated as a gap. That means a leading underscore, as in _privateField, is lost and has to be typed back.

Names with a capital in the middle are split there. JavaScript turns into java_script and GitHub into git_hub. A few names, among them iPhone, iOS, macOS, OAuth and IPv6, are kept whole.

## Choosing a page

The camelCase, kebab-case and sentence case pages on this site each do one job with extra settings, for example keeping acronyms in capitals or listing names that must stay capitalised. Use this page when you need several cases or one that those pages do not cover.

Your text and chosen case are remembered in this browser for your next visit. Clear removes the text.`,
	features: [
		"Six writing cases: upper, lower, title, sentence, alternating and inverse",
		"Seven code cases: camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, dot.case and path/case",
		"Reads names already in another style, such as parseHTMLString or user_id",
		"Converts a whole list of names at once, one per line",
		"Keeps accented letters and Indian scripts intact",
		"Shows the original and the result side by side, with character, word and line counts",
	],
	howToUse: {
		name: "How to change the case of text",
		steps: [
			{ name: "Enter the text", text: "Type or paste into the first box. For code names, put each name on its own line." },
			{ name: "Pick a case", text: "Press a button under Text or under Names in code. The second box shows the result at once." },
			{ name: "Compare or change your mind", text: "Press another button. It always works from your original, not from the last result." },
			{ name: "Copy it", text: "Press Copy Result." },
		],
	},
	faqs: [
		{ question: "How do I change capital letters to small letters without retyping?", answer: "Paste the text and press lower case, or press Sentence case to keep a capital at the start of each sentence." },
		{ question: "What is the difference between camelCase and PascalCase?", answer: "Only the first letter. camelCase starts small, as in totalPrice, and PascalCase starts with a capital, as in TotalPrice." },
		{ question: "How do I convert snake_case to camelCase?", answer: "Paste the names, one per line, and press camelCase. The underscores are found automatically." },
		{ question: "Does Title Case leave small words like \"and\" in lower case?", answer: "No, every word gets a capital. Style guides differ on which small words to lower, so change those by hand." },
		{ question: "Can I convert a JSON file or a block of code?", answer: "No. Every line is treated as one name, so quotes and colons would be removed. Paste just the names." },
	],
	seoDescription: "Convert text to upper, lower, title or sentence case, or names to camelCase, PascalCase, snake_case, CONSTANT_CASE, dot.case and path/case.",
};

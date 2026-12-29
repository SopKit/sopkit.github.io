import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Build the end of a web address from a list of names and values. "q=red shoes" and "size=8" become https://example.com/search?q=red%20shoes&size=8, with every special sign encoded where it has to be.

## Why not type it by hand?

Three signs cause most broken links. A & inside a value starts a new parameter, so "company=Marks & Spencer" would end after Marks. A + is read as a space by most servers, so "c++" arrives as "c" and two spaces. A # ends the query, and everything after it never reaches the server. The builder writes them as %26, %2B and %23.

## Space as %20 or as +

Both are right in different places. %20 works everywhere in an address. The plus sign comes from HTML forms, and a server that follows the rules for forms understands it. Choose + only if you need the exact look of a form, for example to compare with a log.

## Useful cases

- A campaign link with utm_source, utm_medium and utm_campaign
- A mailto: link with a subject and a text. Put mailto:name@example.com into Address in front and use %20, because mail programs show a plus sign as a plus sign
- A test call for an API
- A link that fills in a search form

Write one pair on each line. The same name may appear twice. Lists are written as tag=a and tag=b, or with brackets as tag[]=a if your PHP program expects them.

If the address in front already has a question mark, the new parameters are added with &.`,
	features: [
		"One pair per line, spaces and signs can be typed normally",
		"Encodes &, +, #, %, accents and every script",
		"Space as %20 or +",
		"Adds to an address that already has parameters",
		"Allows repeated names",
	],
	howToUse: {
		name: "How to build a query string",
		steps: [
			{ name: "Enter the pairs", text: "Write name=value, one on each line." },
			{ name: "Add the address", text: "Fill in Address in front, or leave it empty to get the query alone." },
			{ name: "Choose the space", text: "Keep %20 unless you copy the format of a form." },
			{ name: "Run and test", text: "Press Run and open the link once." },
		],
	},
	faqs: [
		{ question: "How do I add UTM parameters to a link?", answer: "Put the page into Address in front and write utm_source=newsletter, utm_medium=email and utm_campaign=spring on three lines." },
		{ question: "Can a value contain an equals sign?", answer: "Yes. Only the first = of a line separates the name from the value." },
		{ question: "Should I encode the values first?", answer: "No. The tool does that, and encoding twice turns %20 into %2520." },
		{ question: "Is the order important?", answer: "For most sites no. Some caches treat another order as another page." },
	],
	seoDescription: "Build a URL query from name=value lines. Encodes &, +, # and spaces correctly, adds to an existing address and is handy for UTM and mailto links.",
};

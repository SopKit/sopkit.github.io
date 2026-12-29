import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert XML into JSON and choose how tags and attributes become keys. "<user id="7"><name>Asha</name></user>" turns into an object with the attribute as @id and the tag as name.

## XML and JSON do not match one to one

XML has attributes, order, comments and text between tags. JSON has objects and lists. Every converter has to make choices, so look at these before you build on the result:

- An attribute gets a sign in front of its name, so it cannot collide with a tag of the same name
- A tag that appears twice under one parent becomes a list
- A tag with attributes and text keeps the text under the key #text
- Comments and processing instructions are left out

The second rule is the one that breaks programs. An order with two items gives a list, an order with one item gives a single object. Code that expects a list then fails on small orders. Handle both cases, or switch on Always write child elements as lists, and every child comes in a list.

## Numbers and text

XML has no types: <zip>00501</zip> is only text. With Numbers and true/false as values, plain numbers such as 5 or 2.5 are written as JSON numbers. Codes with leading zeros, prices such as 24.50 and very long numbers stay text, so nothing is lost.

## Namespaces

A prefix such as g: in a product feed stays part of the key, so you get "g:price". Drop namespace prefixes shortens it to price. That is easier to work with, unless two namespaces use the same name.

## When you want something else

For a table, go one step further: convert the JSON to CSV. If you need a single value out of a large document, an XPath expression is quicker than converting all of it. If the text contains words mixed with tags, as in an article, JSON is a poor target, because the order of words and tags gets lost.`,
	features: [
		"Attributes, repeated tags and text each follow a clear rule",
		"Leading zeros and very long numbers are kept as text",
		"Namespace prefixes can stay in the key or be dropped",
		"Mistakes in the XML are named with line and column",
		"Opens an XML file and saves a .json file",
	],
	howToUse: {
		name: "How to convert XML to JSON",
		steps: [
			{ name: "Add the XML", text: "Paste it into XML text or open a file." },
			{ name: "Check the options", text: "Decide about numbers, lists, the @ sign for attributes and namespace prefixes." },
			{ name: "Look at lists", text: "Compare a tag that appears once with one that appears often." },
			{ name: "Take the JSON", text: "Copy it or download the file, and test it with one record that has a single child and one with several." },
		],
	},
	faqs: [
		{ question: "Why is one element an object and another a list?", answer: "A list appears when the same tag stands more than once under one parent. XML does not say in advance that more could follow." },
		{ question: "Is the order of elements kept?", answer: "Keys follow the order of the document. If different tags alternate, their exact mix cannot be shown in JSON." },
		{ question: "Can I convert it back?", answer: "There is a JSON to XML converter, but comments and the original layout are gone." },
		{ question: "Does it work with SOAP answers and RSS feeds?", answer: "Yes. Both are ordinary XML with namespaces." },
	],
	seoDescription: "Convert XML to JSON with attributes, lists and namespaces handled by clear rules. Leading zeros and long numbers stay exact, mistakes show line and column.",
};

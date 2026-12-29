import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Test an XPath expression on your XML or XHTML and see what it finds. //project/@name gives the names of all projects, count(//project) their number.

## The most useful patterns

- /workshop/project follows the path from the top
- //project finds the element at any depth
- //project[@name="SopKit"] picks by an attribute
- //project[2] is the second one inside its parent. For the second in the whole document, write (//project)[2]
- //price[. > 100] compares a value
- //p[contains(., "urgent")] searches in a text
- //local/text() gives only the text, //project/@name only the attribute

XPath counts from 1 and not from 0.

## Nothing found? Think of namespaces

This is the reason in most cases. If the document has xmlns="http://www.w3.org/2005/Atom", its elements belong to that namespace, and //entry finds nothing, although you can see it. Give the namespace a short name in the field for prefixes, {"a":"http://www.w3.org/2005/Atom"}, and write //a:entry. The name is your choice. Only the address has to match.

As a quick test, //*[local-name()="entry"] ignores namespaces.

## Which version

Browsers speak XPath 1.0, and so do libxml2, PHP and lxml in Python. Functions such as matches(), lower-case() and string-join() came with version 2.0 and do not work here. Java with Saxon and some databases know them. An expression that works on this page will work in nearly every program. If yours fails elsewhere, compare the document first: a scraper often gets other HTML than you see in the browser.`,
	features: [
		"XPath 1.0 as in browsers, PHP and lxml",
		"Elements, attributes, texts, numbers and yes or no as a result",
		"Your own prefixes for namespaces",
		"Reads XML and XHTML",
		"Nothing is uploaded",
	],
	howToUse: {
		name: "How to test an XPath",
		steps: [
			{ name: "Paste the XML", text: "Put the document into Input." },
			{ name: "Write the expression", text: "Start with // if you do not know the path." },
			{ name: "Add prefixes", text: "Only if the document has an xmlns address." },
			{ name: "Run it", text: "Press Run XPath Tester." },
		],
	},
	faqs: [
		{ question: "Can I use it for a web page?", answer: "Only if the code is well-formed XML. For normal HTML, open the developer tools and type $x(\"//h1\") in the console." },
		{ question: "What is the difference from a CSS selector?", answer: "CSS cannot go upwards or compare numbers. XPath can: //price[. > 100]/.." },
		{ question: "How do I select an element by its text?", answer: "//button[normalize-space()=\"Save\"]" },
		{ question: "Why do I get a number instead of elements?", answer: "Functions such as count() and sum() return a number." },
	],
	seoDescription: "Test XPath 1.0 expressions on your XML with namespaces. Shows elements, attributes, texts and numbers, with patterns for common cases.",
};

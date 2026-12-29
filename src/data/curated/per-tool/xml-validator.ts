import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Find out whether an XML document is well formed. The answer is either "Well-formed XML" or the first mistake with its line and column.

## What is checked

The document needs exactly one outer element. Every start tag needs an end tag with the same name, in the right order, and capitals count: <Item> is not closed by </item>. Attributes need quotation marks and may not appear twice in one tag. Names may not begin with a digit. The signs & and < may not stand alone in text. A character below U+0020, such as a stray control code from an old database, is not allowed at all.

Entities are checked too. Only &amp;, &lt;, &gt;, &quot; and &apos; are built in. &nbsp; belongs to HTML, and in XML it is an error unless the DOCTYPE declares it.

## What is not checked

Two words are often mixed up. Well formed means that the text follows the grammar of XML. Valid means that it also follows a schema: the right elements, in the right order, with the right kind of value. This page answers the first question only. For an e-invoice, a sitemap or a bank file you need the validator of the organisation that receives it. Still, begin here, because a schema check cannot even start on a document that is not well formed.

## Typical causes

- A file was cut off while it was downloaded, so the last tags are missing
- Something stands before <?xml ... ?>, often an empty line. The declaration has to be the very first thing in the file
- Text was pasted into a template without changing & to &amp;
- Two files were joined, which gives two outer elements

After a repair, run it again. The check stops at the first mistake, since everything behind it may only be a result of that one.`,
	features: [
		"Names the line and column of the first mistake",
		"Checks tag order, attributes, names, entities and forbidden characters",
		"Accepts namespaces, CDATA, comments and a DOCTYPE",
		"Never loads files or addresses named in the document",
		"Says plainly that a schema was not checked",
	],
	howToUse: {
		name: "How to check XML",
		steps: [
			{ name: "Paste the document", text: "Put the whole text into Input, with the first line." },
			{ name: "Run it", text: "Press Run XML Validator." },
			{ name: "Go to the place", text: "If there is a mistake, open that line in your editor and repair it." },
			{ name: "Repeat", text: "Run it again until the answer is \"Well-formed XML\"." },
		],
	},
	faqs: [
		{ question: "Is &nbsp; allowed in XML?", answer: "Not without a declaration. Write &#160; instead, which means the same and needs none." },
		{ question: "Can it check against an XSD file?", answer: "No. A schema check needs a program such as xmllint or your XML editor." },
		{ question: "Why does an empty line at the start matter?", answer: "The XML declaration may only stand at the very beginning. Without the declaration, empty lines there are fine." },
		{ question: "Does upper and lower case matter?", answer: "Yes. In XML, Title and title are two different elements." },
	],
	seoDescription: "Check whether XML is well formed and see the line and column of the first mistake: open tags, bare ampersands, bad attributes, unknown entities.",
};

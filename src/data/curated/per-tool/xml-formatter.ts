import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste XML that arrived on one line and get it indented, or shrink indented XML to one line. While it formats, the tool also reads the whole document, so a tag that does not close is reported with its line and column.

## Whitespace is part of the data

Most formatters move every tag to its own line. In XML that can change the content. In "<p>Read the <b>last</b> page</p>" the spaces around the b tag belong to the sentence. This formatter indents only elements that hold other elements. As soon as an element holds words, it is printed exactly as it was, and so is everything under xml:space="preserve".

## Errors you may see

- "Line 2, column 6: </a> does not match <b>": the inner tag was never closed
- "Line 1, column 8: A single & has to be written as &amp;": a bare ampersand, common in company names and web addresses
- "<b> is a second root element": XML allows one outer element only
- An attribute without quotation marks, which HTML accepts and XML does not

Repair the first message first. One missing end tag often causes several of the later ones.

## What stays as it is

Attributes keep their order and their quotation marks. CDATA sections, processing instructions, the XML declaration, the DOCTYPE and entities such as &#169; are copied without a change. Comments stay unless you switch off Keep comments. The only visible edit besides spaces is that an element without content, <a></a>, may be written as <a/>. Both mean the same.

## One line for sending

The choice One line (minify) removes the space between tags. A sitemap or a SOAP message gets smaller that way, though a server that compresses its answers gains little from it.

## Well-formed is not valid

A document can follow every rule of XML and still be refused by the program that receives it, because a required element is missing or in the wrong place. That is decided by a schema (XSD or DTD). This page does not check schemas.`,
	features: [
		"Indents with 2 spaces, 4 spaces or a tab, or prints a single line",
		"Leaves elements with text untouched, so no space is lost or added",
		"Shows the line and column of the first mistake",
		"Keeps CDATA, declarations, entities and attribute order",
		"Comments can be kept or removed",
		"Opens .xml, .svg and .rss files and saves the result",
	],
	howToUse: {
		name: "How to format XML",
		steps: [
			{ name: "Add the XML", text: "Paste it into XML to format or use Open an XML file." },
			{ name: "Choose the indentation", text: "2 spaces is common, One line (minify) makes it compact." },
			{ name: "Correct mistakes", text: "If a message names a line and column, repair that place first." },
			{ name: "Take the result", text: "Press Copy XML or download the file." },
		],
	},
	faqs: [
		{ question: "Why is one paragraph not indented?", answer: "It holds text next to tags. Adding line breaks there would add spaces to the text, so the tool leaves it alone." },
		{ question: "Can I format an SVG or an RSS feed?", answer: "Yes. Both are XML." },
		{ question: "Can I format HTML with it?", answer: "Only XHTML. Normal HTML has tags without an end, such as br and img, and those count as mistakes here. Use the HTML beautifier." },
		{ question: "Does it load the DTD or other files named in the document?", answer: "No. Nothing outside your text is read, so an external entity cannot pull in a file." },
	],
	seoDescription: "Indent or minify XML without changing its text. Mistakes are shown with line and column. Keeps CDATA, entities, comments and attribute order.",
};

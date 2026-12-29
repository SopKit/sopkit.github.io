import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against the HTML Living Standard (text and attribute escaping,
// named character references) and the HTML 4.01 entity lists.
export const content: ManualToolContent = {
	whatItIs: `HTML encoding replaces the characters that a browser would read as code, so <b> can be shown on a page as the text <b>. Paste text or markup above and copy the encoded version. Choose whether to replace only the five characters that matter, every accented letter and symbol as well, or everything. A table with all 252 HTML 4 entities is below the tool.

## The five characters

- & becomes &amp;
- < becomes &lt;
- > becomes &gt;
- " becomes &quot;
- ' becomes &#39;

Between tags only & and < can break a page. The quotes matter inside attributes: a value in double quotes ends at the next double quote, whatever was meant. Replacing all five is safe in both places, so it is the default.

The apostrophe is written as a number on purpose. &apos; is valid in HTML now but was not in HTML 4, and some old email software still prints it as it stands.

## Example

With the default settings, <a href="/café?a=1&b=2">Tom & Zoë's</a> becomes &lt;a href=&quot;/café?a=1&amp;b=2&quot;&gt;Tom &amp; Zoë&#39;s&lt;/a&gt;, and the heading counts nine replaced characters. The é and ë stay, because a UTF-8 page can hold them directly. Choose "Those plus é, €, 👋 and other non-ASCII" and they turn into &eacute; and &euml;.

## When to encode more than five

Pages have been UTF-8 for a long time, so entities for é or € are rarely needed. They still help when text passes through something that damages non-English letters: an old email template, a mainframe export, a .properties or .ini file, a CMS that shows question marks.

Entity style decides how these are written. Names are easier to read, but only 252 characters have an HTML 4 name. Everything else, emoji included, gets a number: 👋 is &#128075; or, in hexadecimal, &#x1F44B;. Both numbers mean the same character.

## Double encoding

Encoding &amp; again gives &amp;amp;, and the visitor then sees &amp; on the page. It happens when a template engine already encodes for you. The tool warns when the input holds entities, and Keep existing entities leaves them alone while it encodes the rest.

## What it does not protect against

Encoding is right for text between tags and in quoted attributes. It does not make text safe inside a script block, a style block, an onclick attribute or the address of a link: a javascript: address is still dangerous after encoding. In a web application, let the template engine do this on output, and use this page for code samples, email templates and one-off snippets.`,
	features: [
		"Three ranges: the five markup characters, all non-ASCII characters too, or every character",
		"Named, decimal or hexadecimal entities",
		"Keep existing entities prevents &amp;amp;",
		"Handles emoji as one character with one correct number",
		"Searchable table of 252 entities with a copy button on each row",
		"Counts how many characters were replaced",
	],
	howToUse: {
		name: "How to encode text as HTML entities",
		steps: [
			{ name: "Paste the text", text: "Put your text or code into Text or HTML to encode. The result updates while you type." },
			{ name: "Choose the characters", text: "Leave Characters to encode on the first option for a web page, or pick the second for systems that only keep ASCII." },
			{ name: "Choose the style", text: "Set Entity style to names, decimal numbers or hexadecimal numbers." },
			{ name: "Copy it", text: "Press Copy, and paste the result into your HTML source, not into a visual editor, which would encode it again." },
		],
	},
	faqs: [
		{ question: "How do I show HTML code on a web page?", answer: "Encode it here and place the result inside pre and code tags. The browser prints the tags instead of obeying them." },
		{ question: "What is the entity for a non-breaking space?", answer: "&nbsp;, or &#160; as a number. It is in the entity list, where it is shown as (space)." },
		{ question: "Is &#39; better than &apos;?", answer: "Both work in current browsers. The number also works in HTML 4 software, which never had &apos;, so it is what this tool writes." },
		{ question: "Does encoding every character hide an email address from spammers?", answer: "Only from the simplest scrapers. Any program that parses HTML reads the entities as normal letters." },
		{ question: "Is HTML encoding the same as URL encoding?", answer: "No. A space or & in a web address is written with percent signs, such as %20 and %26. HTML entities belong in the page source." },
	],
	seoDescription: "Turn < > & and quotes into HTML entities, or encode every accent and emoji. Named, decimal or hex, with a searchable list of 252 entities.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make HTML text safe for XML. Named entities that only HTML knows, such as &nbsp; or &eacute;, are changed to numbers that every XML program accepts, and the signs & and < are written as &amp; and &lt; where XML needs that.

## Why feeds and imports fail

HTML has more than two thousand names for characters. XML has five: &amp;, &lt;, &gt;, &quot; and &apos;. A product text copied from a web page and pasted into a shop feed, an RSS file or an Android strings file therefore stops the import with "undefined entity". One &nbsp; is enough.

## Three tabs for three situations

Fix HTML names is for text that already contains XML or HTML tags. "Caf&eacute;&nbsp;&copy; 2026" becomes "Caf&#233;&#160;&#169; 2026". Tags and the five XML names stay as they are.

Escape everything is for text that has to appear as text. "<b>5 & 6</b>" becomes "&lt;b&gt;5 &amp; 6&lt;/b&gt;", so an XML reader shows the letters of the tag and does not act on it.

Read entities goes back: names and numbers become characters again.

## Options

Escape " and ' too is needed only when the text goes into an attribute. Between tags, quotation marks are harmless. Write é and other letters as numbers turns everything outside plain ASCII into numbers, for old systems that cannot store UTF-8. With a modern file, leave the letters as they are, because Café is easier to read than Caf&#233;.

## Characters that no entity can save

XML 1.0 forbids most control characters, for example U+0000 or U+000B, even when they are written as &#11;. They get into texts through old word processors and databases. The tool removes them and says how many there were.

## Do it once

If text is escaped twice, readers see &amp;amp; on the page. Check whether your export program escapes by itself before you use the result.`,
	features: [
		"Changes all HTML names to numbers that XML accepts",
		"Escapes a whole text for use as text or as an attribute",
		"Reads entities back into characters",
		"Optional numbers for every letter outside ASCII",
		"Removes control characters that XML forbids and counts them",
	],
	howToUse: {
		name: "How to convert HTML entities for XML",
		steps: [
			{ name: "Choose the task", text: "Open Fix HTML names, Escape everything or Read entities." },
			{ name: "Paste the text", text: "Enter one line or a whole document." },
			{ name: "Set the options", text: "Escape quotation marks only for attributes." },
			{ name: "Copy the result", text: "Paste it into the feed or file, then check that file with the XML validator." },
		],
	},
	faqs: [
		{ question: "What is the XML version of &nbsp;?", answer: "&#160; or &#xA0;. Both give a no-break space." },
		{ question: "Do I have to escape the > sign?", answer: "Only in the sequence ]]>. The tool does it everywhere, which is always allowed." },
		{ question: "Is &apos; allowed in HTML?", answer: "In HTML5 yes. Very old browsers did not know it, so &#39; is common there." },
		{ question: "Should I use CDATA instead?", answer: "CDATA keeps the text readable and needs no escaping, but the text may not contain ]]> and many tools drop the mark when they save the file." },
	],
	seoDescription: "Change HTML entities such as &nbsp; into numbers that XML accepts, escape text for XML or read entities back. Removes characters that XML forbids.",
};

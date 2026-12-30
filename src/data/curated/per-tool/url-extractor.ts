import type { ManualToolContent } from "../../tool-manual-content";

// Written from EntityExtractorTool.tsx (url) and findLinks in src/lib/text/extract.ts. Results were read from the running page.
export const content: ManualToolContent = {
	whatItIs: `Paste an e-mail, a chat, a README or a log, and every web address in it comes out as a list, one per line, ready to copy.

## Where simple searches go wrong

Links in real text have things attached to them. This line has most of the problems in it:

See (https://en.wikipedia.org/wiki/Mercury_(planet)). Then [docs](https://docs.example.org/a?x=1&y=2), https://docs.example.org/a?x=1&y=2! www.example.in/offers; readme.md, me@example.com

The tool finds three links:

- https://en.wikipedia.org/wiki/Mercury_(planet). The bracket that belongs to the address stays, the one around it goes
- https://docs.example.org/a?x=1&y=2, found 2 times. The Markdown brackets and the exclamation mark are not part of it
- https://www.example.in/offers, with https:// put in front

readme.md looks like a domain, because .md is the ending of Moldova, but it is read as a file name. The e-mail address is left out too.

## With or without https://

Links without https:// is on at first and also finds names such as example.com/page. That helps with chats and printed text. In source code it can pick up things that are no links, so turn it off there and only complete addresses remain. ftp:// and ws:// addresses count as complete.

## One list, no repeats

An address that occurs several times is listed once, with a count. Example.com and example.com/ are the same page and are counted together, but /A and /a are kept apart, since a server may treat them as different. Most frequent first puts the busiest links on top, which is handy for a server log.

The text file holds the addresses only. The CSV file also has the host and the count of each.

## What happens to the links

Links are not opened, so the list can hold dead ones. Tracking codes such as utm_source stay in the address; URL cleaner removes them. And if you have the HTML of a page, HTML link extractor is the better tool, because it also reads short links such as /about and shows the link text.`,
	features: [
		"Separates links from brackets, quotes and full stops around them",
		"Reads Markdown links and &amp; from HTML source",
		"Adds https:// to bare names, or ignores them",
		"Counts repeats and lists each address once",
		"Leaves out file names and e-mail addresses",
		"Saves a plain list or a CSV file with counts",
	],
	howToUse: {
		name: "How to extract links from text",
		steps: [
			{ name: "Paste the text", text: "Or open a text file of up to 20 MB, such as a log, an .eml mail or an HTML page." },
			{ name: "Decide about bare names", text: "Turn off Links without https:// if you only want complete addresses." },
			{ name: "Choose the Order", text: "As found, A to Z, or most frequent first." },
			{ name: "Take the list", text: "Press Copy list or one of the two download buttons." },
		],
	},
	faqs: [
		{ question: "Can it read a PDF or a Word file?", answer: "Not directly. Open the file, select everything, copy it and paste it here. A link hidden behind a word, such as \"click here\", is lost that way." },
		{ question: "Can I get the links of a live website?", answer: "Open the page, press Ctrl+U to see its source and paste that. This tool does not load pages itself." },
		{ question: "Why is a link cut off?", answer: "It contained a space or a line break in the text, which e-mail programs sometimes add. Join the parts and it is found whole." },
		{ question: "Does it find localhost and IP addresses?", answer: "Yes, if they start with http:// or https://." },
	],
	seoDescription: "Get every link out of an e-mail, chat, Markdown file or log. Brackets and full stops around a link are left out, repeats are counted, list as TXT or CSV.",
};

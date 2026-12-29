import type { ManualToolContent } from "../../tool-manual-content";

// Written from MarkdownStudio.tsx and lib/text/markdown.ts (marked with GFM, cleaned by DOMPurify).
// The table example was run through markdownToHtml(). Reference: github.github.com/gfm
export const content: ManualToolContent = {
	whatItIs: `Paste Markdown and get clean HTML to put in a website, a CMS or an email template. The conversion follows GitHub Flavored Markdown, so tables, task lists, struck-out text and bare links work besides the basics.

## From source to code

This Markdown:

- ## Tea *times*
- | Assam | 4 |

turns into a level-two heading with Tea and an emphasised word in it, and a table row with two cells. With Add ids to headings switched on, the heading becomes h2 with the id tea-times, which lets you link to it with #tea-times. The colons in the divider line of a table set left, right or centred columns.

All six heading levels are supported. So are nested lists, quotes, code blocks with a language name, images, links and horizontal rules.

## Fragment or whole page

By default you get only the body: headings, paragraphs and lists without html or head tags. That is what a CMS wants, because the site brings its own page around it.

Copy a complete page adds a head with the title and a small style sheet. Download .html always saves a complete page, so the file looks decent when you open it on its own.

## What is taken out, and why

Markdown may contain raw HTML, and raw HTML may contain a script. If you publish text that other people wrote, that is a risk. The converter therefore removes:

- script, iframe, object and embed tags
- forms and style blocks
- attributes that run code, such as onerror and onclick
- javascript: addresses in links

A pasted image tag with an onerror attribute keeps the image and loses the attribute. The preview is shown in a locked frame as well, where scripts cannot run. Harmless HTML such as sub, details or a table stays.

If your own site turns Markdown into HTML on a server, clean it there too. Cleaning here protects only what you convert here.

## Line breaks that vanish

In standard Markdown a single line break is just a space. To start a new line inside a paragraph, end the line with two spaces or a backslash. If your text comes from a chat or a note app that treats every line break as real, turn on Keep single line breaks.

## For email

Email programs ignore much of modern CSS and often drop style sheets. The plain output here is a safe start, but colours and widths have to be written as inline styles in your email tool.`,
	features: [
		"GitHub Flavored Markdown: tables, task lists, strikethrough and automatic links",
		"HTML code and rendered preview in two tabs",
		"Scripts, forms, frames and event attributes removed",
		"Optional ids on headings, built by GitHub's rules",
		"Copy a fragment or a complete page",
		"Opens .md files up to 5 MB and saves .html and .md",
	],
	howToUse: {
		name: "How to convert Markdown to HTML",
		steps: [
			{ name: "Add the Markdown", text: "Type or paste it in Markdown source, or open a .md file. The buttons above the box insert common marks." },
			{ name: "Look at the preview", text: "Open the Preview tab and check headings, lists and tables." },
			{ name: "Set the options", text: "Turn on heading ids, single line breaks or a complete page if you need them." },
			{ name: "Take the HTML", text: "Press Copy HTML in the HTML code tab, or Download .html for a file that opens in a browser." },
		],
	},
	faqs: [
		{ question: "Why is my table not converted?", answer: "A table needs a divider line under its first row, such as |---|---|, and usually a blank line before it. Without the divider the rows stay ordinary text." },
		{ question: "Can I keep my own CSS classes?", answer: "Yes, if you write the element as HTML in the source, for example a p tag with a class. Class attributes are kept. Markdown itself has no notation for them." },
		{ question: "Does it colour code blocks?", answer: "It adds the language as a class name, such as language-js. A highlighting script on your site can use that. No colours are added here." },
		{ question: "Are footnotes and maths supported?", answer: "No. Maths marks stay as plain text, and a footnote mark such as [^1] can come out as an odd link, so write footnotes as ordinary text or as HTML." },
		{ question: "Can I turn HTML back into Markdown?", answer: "Yes, with the separate HTML to Markdown tool on this site." },
	],
	seoDescription: "Convert Markdown to clean HTML with tables, task lists and heading ids. Preview it, copy a fragment or a full page. Scripts and unsafe attributes are removed.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Behaviour checked in tests/unit/markdown-toc.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste a README, a wiki page or a blog post in Markdown and get a list of everything it links to: normal links, reference links, bare web addresses, images, and links written as HTML. It reads the document the way a Markdown program does, so a link inside a code block is not counted and a reference is matched with its address.

## One document, four addresses

The sample is a short set of release notes. It contains [upgrade guide][guide], whose address is defined at the bottom of the file, a normal link to a change list, an image, and a definition called "old" that nothing uses. The result is:

- upgrade guide, https://example.com/upgrade
- change list, https://example.com/changes
- Search page, images/search.png
- old, https://example.com/2019

The first line is what a simple text search gets wrong, since the words and the address stand far apart. The last one is a leftover: a reference that no text points to. In the CSV output its type is "unused reference", which makes such definitions easy to clear out.

## Picking an output

- Text, tab, URL pastes into a spreadsheet as two columns.
- URLs only gives each address once. Use it for a link checker or a download list.
- CSV adds a type column (link, image, html link, html image or unused reference) and the title, the text that appears when you hover.

Include narrows the list to links or to images. An image that is itself a link, like the badges at the top of many projects, appears twice: the picture and the page it opens. The link has no text of its own in that case, so its first column is empty.

## Details worth knowing

Addresses are listed exactly as written. A relative path such as docs/setup.md or an anchor such as #install stays relative, because the tool does not know where your file lives. Web addresses typed without brackets are included, and an email address in the text becomes a mailto link, as on GitHub. For links in HTML tags the visible words are not shown, only the address.

A YAML block at the top of the file is skipped, so a link in your front matter will not be in the list.

The tool does not visit any of the addresses and cannot say whether they still work. For a web page in HTML, use the HTML link extractor; for plain text without Markdown, the URL extractor.`,
	features: [
		"Resolves reference links to their address",
		"Lists images, bare addresses and HTML a and img tags too",
		"Ignores links inside code blocks and inline code",
		"Reports reference definitions that nothing uses",
		"Output as tab-separated text, plain URLs or CSV with type and title",
		"Filter for links only or images only",
	],
	howToUse: {
		name: "How to extract links from Markdown",
		steps: [
			{ name: "Paste the file", text: "Copy the raw Markdown, not the rendered page, into the Markdown box." },
			{ name: "Choose links or images", text: "Set Include to Links and images, Links only or Images only." },
			{ name: "Choose the format", text: "Set Output to URLs only for a link checker, or to CSV for an overview." },
			{ name: "Extract", text: "Press Extract links, then copy the list or download it as a file." },
		],
	},
	faqs: [
		{ question: "How do I get the raw Markdown of a GitHub README?", answer: "Open the file on GitHub and press the Raw button, or the copy button next to it, and paste the result here." },
		{ question: "Does it check for broken links?", answer: "No. It lists the addresses without opening them. Paste the URLs only output into a link checker." },
		{ question: "Why is the text column empty for some links?", answer: "The link wraps an image, or it is an HTML tag. In both cases there is no Markdown link text to show." },
		{ question: "Can it convert relative links to full addresses?", answer: "No, they are listed as they stand in the file. You can add the site address with a find and replace." },
		{ question: "Is the same address listed twice?", answer: "In the text and CSV outputs, yes, once for each place it is used. URLs only lists each address once." },
	],
	seoDescription: "List every link and image in a Markdown file, with reference links resolved and unused references flagged. Export as text, URLs only or CSV.",
};

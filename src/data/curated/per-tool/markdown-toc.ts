import type { ManualToolContent } from "../../tool-manual-content";

// Anchor rules checked against github.com recordings; see tests/unit/markdown-toc.test.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste a Markdown file and this generator writes a nested list of its headings, each linked to the right place on the page. The links follow GitHub's rules, so the list works in a README, a wiki page or an issue as it is.

## From headings to a list

The sample document has the title Release notes, two sections that are both called What is new, and two subsections, Faster search and C# client. The output is:

- [What is new](#what-is-new)
- two spaces further in, [Faster search](#faster-search) and [C# client](#c-client)
- [What is new](#what-is-new-1)

The title is not in the list because it starts at heading level 2 by default; a page rarely needs a link to its own title. Set the first number to 1 to include it. The second number sets the deepest level, so 2 to 3 gives a compact list for a long manual.

## How GitHub builds an anchor

GitHub's documentation gives the rules: small letters, spaces become hyphens, other punctuation is removed, formatting such as asterisks is ignored, and a repeated heading gets -1, -2 and so on. Three results of these rules catch people out:

- "C# client" becomes c-client, without the sign. "Q & A" becomes q--a with two hyphens, because the & goes and both spaces stay.
- A heading that starts with an emoji gets an anchor that starts with a hyphen: "🚀 Launch" is #-launch.
- Letters of other languages are kept. "हिन्दी भाषा" becomes हिन्दी-भाषा.

We compared the results with 78 anchors recorded from github.com by the github-slugger project; 72 matched. Of the other six, five depend on spaces at the start or end of the text, which Markdown removes from a real heading, and one is a line of rare characters that not every Unicode version defines.

GitLab documents the same rules for its own anchors. Bitbucket and static site generators may differ, so test one heading with punctuation before you trust the list there.

## What counts as a heading

Lines with one to six # signs and a space, and also the older style with a row of === or --- under the text. A # comment in a code block, in an HTML comment or in the YAML block at the top is not a heading. "#Setup" without the space is not one either, on GitHub or here.

Links inside headings are reduced to their words, since one link cannot contain another. If a level is skipped, for example ## followed by ####, the entry is indented one step and not two.

The list is a snapshot. When you rename a heading, its anchor changes, so create the list again. On GitHub, the outline button of a README shows an automatic table of contents, but readers have to open it.`,
	features: [
		"Anchors that match github.com, including repeated headings and emoji",
		"Choose the first and last heading level",
		"Ignores # lines in code blocks, comments and front matter",
		"Reads # headings and underlined headings",
		"Indents by structure, so skipped levels do not break the list",
		"Download as a .md file or copy",
	],
	howToUse: {
		name: "How to add a table of contents to a README",
		steps: [
			{ name: "Paste the Markdown", text: "Copy the whole file, as raw text, into the Markdown box." },
			{ name: "Set the levels", text: "Use 2 and 3 for a short list. Keep 6 as the second number to list every heading." },
			{ name: "Create the list", text: "Press Create table of contents." },
			{ name: "Place it", text: "Copy the list and paste it under the title or introduction of your file, then try one link in the preview." },
		],
	},
	faqs: [
		{ question: "Does GitHub create a table of contents automatically?", answer: "It shows an outline menu for files with headings, but that menu is not part of the page. A list in the file itself is visible to everyone and also works in other places that show the README." },
		{ question: "Why does my link to a heading not jump?", answer: "Usually the heading was changed after the list was made, or the page is shown by a program with other anchor rules. Create the list again and compare the anchor with the address you get by clicking the link icon beside the heading." },
		{ question: "How are two headings with the same name handled?", answer: "The first keeps the plain anchor, the second gets -1 and the third -2, in the order they appear in the file." },
		{ question: "Can I leave out some headings?", answer: "Only by level. For single headings, delete their lines from the result; the other links are not affected." },
		{ question: "Does it work for GitLab or Obsidian?", answer: "GitLab describes the same anchor rules in its documentation, so the list should work there. Obsidian links to a heading by its text and not by an anchor, so it will not." },
	],
	seoDescription: "Create a linked table of contents for a README or Markdown file. Anchors follow GitHub's rules, including repeated headings, emoji and Hindi.",
};

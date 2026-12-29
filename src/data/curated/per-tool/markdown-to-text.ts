import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Remove the Markdown marks and keep the words. Headings lose their #, links keep their text, tables become readable lines, and the result can be pasted into an email, a chat or a form that shows asterisks as asterisks.

## What each mark becomes

- "## Install" becomes Install on its own line
- "**Save** the _file_" becomes Save the file
- "[the guide](https://example.com)" becomes the guide, or the guide (https://example.com) with Keep link addresses
- "- [x] Buy milk" keeps its list mark, and you choose which sign stands in front of list items
- A code block keeps every space, only the fence of three backticks goes

The text is read by a real Markdown parser and then written out as plain text. That is why an asterisk in "5 * 3 * 2" survives, and an underscore inside file_name_v2 does too. Tools that delete signs by search and replace lose those.

## When plain text is better than Markdown

Answers from AI assistants arrive as Markdown. In a text message, a support form or a subject line the marks look like noise. The same is true for release notes that go into an app store, for alt texts and for text that will be read aloud. A speech program would otherwise say "asterisk asterisk".

Word counts are also more honest without marks and addresses, because a long link counts as a word or more.

## Limits

Pictures become their description, since plain text cannot show them. Table columns are separated but not drawn. HTML inside the Markdown is reduced to its words. There is no way back: once the marks are gone, the tool cannot know which words were bold.

If you want to keep the formatting, convert to HTML instead and paste that into the mail program, or save a PDF.`,
	features: [
		"Reads Markdown with a parser, so signs inside words and formulas stay",
		"Link addresses can be kept in brackets or dropped",
		"Your choice of sign before list items",
		"Code blocks keep their spaces",
		"Download as a .txt file",
	],
	howToUse: {
		name: "How to remove Markdown formatting",
		steps: [
			{ name: "Paste", text: "Put the text under Markdown." },
			{ name: "Decide about lists", text: "Set the Mark before list items." },
			{ name: "Decide about links", text: "Switch on Keep link addresses if readers need them." },
			{ name: "Take the result", text: "Press Copy text or Download .txt." },
		],
	},
	faqs: [
		{ question: "How do I remove asterisks from ChatGPT text?", answer: "Paste the answer here and copy the result. The asterisks for bold and lists go, the words and line breaks stay." },
		{ question: "Are emoji removed?", answer: "No. Emoji are normal characters and not Markdown." },
		{ question: "Does it handle GitHub tables and task lists?", answer: "Yes. Both are read as GitHub writes them." },
		{ question: "Can it convert plain text into Markdown?", answer: "Not reliably, because plain text has no marks to work from. HTML can be converted into Markdown with a separate tool." },
	],
	seoDescription: "Strip Markdown marks and keep the words: headings, bold, links, tables and code. Choose the list mark, keep link addresses if you want, copy or download.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Paste HTML on one long line and get it with one tag below the other, indented by two spaces. Styles inside <style> and scripts inside <script> are formatted as CSS and JavaScript.

## Why some tags stay on the same line

<p>Read the <b>last</b> page</p> is not broken up, and that is right. In HTML, a line break between inline elements such as b, a or span appears as a space. If a formatter put each of them on its own line, "un<b>break</b>able" would show gaps in the middle of the word. The tool uses Prettier, which knows which elements are inline and which are blocks.

Sometimes you will see a > at the start of the next line. It looks odd and has the same reason: the line is broken inside the tag, where a break has no effect on the page.

## Templates and fragments

A complete page is not necessary. A piece copied from the developer tools works as well. Placeholders like {{ name }} are kept. Code of a server language, such as <?php or <% %>, is not HTML and may stop the formatter or end up in a strange place.

## What it does not correct

Browsers repair most mistakes without a word. The formatter is stricter: an end tag that fits nothing, as in <div><section>text</div>, stops it with the line and column. A missing end tag at the end of the file is added. If the indentation suddenly goes wrong halfway down, look just above that point for a tag that was never closed.

Attributes keep their order and their values. Long tags are divided, one attribute on each line.`,
	features: [
		"One element per line where that is safe, inline text stays together",
		"Formats CSS and JavaScript inside the page",
		"Accepts fragments as well as whole pages",
		"Names the place of an end tag that fits nothing",
		"Same style as Prettier in an editor",
	],
	howToUse: {
		name: "How to format HTML",
		steps: [
			{ name: "Paste the markup", text: "Put a page or a part of it into Input." },
			{ name: "Run it", text: "Press Run HTML Beautifier." },
			{ name: "Look at the depth", text: "The last closing tags should return to the left edge." },
			{ name: "Copy the result", text: "Take it back to your editor or download the file." },
		],
	},
	faqs: [
		{ question: "Does it change how my page looks?", answer: "It is made not to. Inline elements stay together, so no spaces appear or vanish between words." },
		{ question: "Can it find missing end tags?", answer: "Often. If a later end tag does not fit, you get its line and column. In other cases the indentation shows where the structure goes wrong." },
		{ question: "Can I format an email template?", answer: "Yes, but compare the result in a mail program. Old versions of Outlook react to line breaks around images." },
		{ question: "How do I make HTML small again?", answer: "With the HTML minifier, which removes comments and spaces between tags." },
	],
	seoDescription: "Format HTML with clean indentation while inline text stays together. Also formats style and script blocks, and accepts fragments of a page.",
};

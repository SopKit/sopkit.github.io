import type { ManualToolContent } from "../../tool-manual-content";

// Written from headings() in lib/engines/seo.js.
// Sources: developers.google.com/search/docs/fundamentals/seo-starter-guide, w3.org/WAI/tutorials/page-structure/headings/
export const content: ManualToolContent = {
	whatItIs: `Paste the HTML of a page and get its headings, H1 to H6, as an indented outline with every skipped level marked. It also lists empty headings and pages without an H1.

## An outline with one mistake

The sample on the page is a recipe with six headings. Press Check headings and the outline reads:

- H1 Sourdough bread for beginners
- H2 What you need
- H4 Choosing a flour, marked "skips a level"
- H2 Method
- H3 Mix and rest
- H3 Shape and bake

The H4 sits directly under an H2, so a listener using a screen reader hears "level 4" and may wonder which level 3 heading they missed. Making it an H3 fixes the outline. The step back from H4 to H2 is not marked, because closing two levels at once is normal when a new section starts.

## Who actually benefits

People who use a screen reader. They often move through a page by jumping from heading to heading, much as others skim with their eyes, and the levels tell them what belongs to what. The W3C's advice is to nest headings by rank and avoid skipping one on the way down.

Google Search cares less. Its own starter guide says that headings in the wrong order make no difference from its point of view, and that there is no ideal number of them. So fix the outline for readers. Do not expect a ranking change from turning an H4 into an H3.

## Is more than one H1 allowed?

Yes, HTML permits it, and the checker reports it under Worth checking and not as a fault. One H1 that names the page is still the easiest pattern to follow. Several usually come from a template that wraps the logo in an H1 as well as the article title.

A page whose first heading is an H2 is flagged gently too. That is fine if a menu or banner with its own heading comes before the main title.

## Headings chosen for their size

Most skipped levels come from picking H4 because it looks smaller. Choose the level for its place in the outline and set the size in CSS. The reverse mistake is a bold paragraph that looks like a heading but is not one. The checker cannot see those, because nothing in the HTML says they are headings; if a section you can see is absent from the outline, that is why.

## Getting the right HTML

Copy it from View page source. If the site builds its content with JavaScript, the source may hold no headings at all; in that case open the developer tools, right-click the html element and copy its outer HTML. Text copied from the visible page has no tags and gives "No headings found". Elements with role="heading" and an aria-level count as headings of that level.`,
	features: [
		"Indented outline of every heading in page order",
		"Marks each jump down that skips a level, with the level to use instead",
		"Lists headings that are empty",
		"Counts headings by level",
		"Separates faults to fix from things that may be fine, such as two H1s",
		"Works on a whole page or a fragment, including pages behind a login",
	],
	howToUse: {
		name: "How to check the heading structure of a page",
		steps: [
			{ name: "Copy the HTML", text: "Open the page, choose View page source, select all and copy." },
			{ name: "Paste it", text: "Replace the sample in the Input box." },
			{ name: "Run the check", text: "Press Check headings and read the outline from top to bottom. It should make sense as a table of contents." },
			{ name: "Correct and repeat", text: "Work through the lines under To fix, then paste the changed HTML to confirm." },
		],
	},
	faqs: [
		{ question: "Does heading order affect Google rankings?", answer: "Google says it does not: out-of-order headings are fine from the Search point of view. The order matters for people who navigate with a screen reader." },
		{ question: "Can I go from H2 straight to H4?", answer: "It is valid HTML but poor structure, because it suggests a missing section. Use H3, and make it smaller with CSS if you want." },
		{ question: "Can I go from H4 back to H2?", answer: "Yes. That closes the subsections and starts a new section, so it is not reported." },
		{ question: "How many H1 tags should a page have?", answer: "One is the clearest choice. More than one is allowed, and Google has no required number." },
		{ question: "Why are some headings on my page missing from the list?", answer: "They are probably styled paragraphs or divs, or they are added by JavaScript after the source loads. Copy the outer HTML from the developer tools to include the second kind." },
	],
	seoDescription: "Paste a page's HTML to see its H1 to H6 outline, with skipped levels and empty headings marked. Says what matters to screen readers and what Google ignores.",
};

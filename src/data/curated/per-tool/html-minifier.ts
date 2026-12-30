import type { ManualToolContent } from "../../tool-manual-content";

// Written from minifyHtml in src/lib/text/dev/minify.ts. Results were read from the running page.
// Source: html.spec.whatwg.org/multipage/syntax.html (void elements, optional tags), developer.mozilla.org on whitespace in HTML
export const content: ManualToolContent = {
	whatItIs: `The minifier takes comments, line breaks and extra spaces out of an HTML file and leaves the page looking the same. It is a careful one: it removes less than some build tools do, and in return nothing on an ordinary page moves.

## Spaces that count and spaces that do not

In HTML a line break between two words or two links is shown as a space. Take it away, and "Go" and "No" on two neighbouring buttons stick together. So the rule depends on the tag:

- Around blocks such as div, p, li, table and headings, the spaces go completely
- Between words, links, b, i, span, img and button, one space stays
- Inside pre and textarea nothing is touched
- Inside script and style nothing is touched either. Use the JavaScript and CSS minifiers for those parts

Take a div over four lines, with a comment, an indented paragraph and three spaces after "Hello". It becomes <div><p>Hello <b>big</b> world</p></div>. The space before "world" is still there.

## What a minified page saves

The menu that is loaded as an example goes from 129 to 108 bytes, 16.3% less. Hand-written pages with deep indentation save more, and pages from a site builder often have no spare spaces left. If your server sends files with gzip or Brotli, much of this gain is there already, since both are good at repeated spaces. The two add up, but the second step is a small one. Large pictures and unused scripts are the better place to start on a slow page.

## Comments that stay

Conditional comments for old Outlook and Internet Explorer versions begin with <!--[if and are kept, because e-mail templates depend on them. Comments that start with <!--! are kept too; that is the usual mark for a licence. With Keep comments switched on, all of them remain.

## One case to check

If your style sheet puts li or div elements side by side with display: inline-block, the gaps between them come from the line breaks in the HTML. Those gaps disappear. Set them with margin or gap instead, and look at the page once before you publish it.

Keep the original file. A minified page can be indented again, but its comments are gone.`,
	features: [
		"Removes comments and the spaces around block elements",
		"Leaves one space between words, links and buttons",
		"Does not touch pre, textarea, script and style",
		"Keeps conditional comments and licence comments",
		"Shows the size before and after in bytes",
	],
	howToUse: {
		name: "How to minify HTML",
		steps: [
			{ name: "Paste the HTML", text: "A whole page or a part of it goes into Input." },
			{ name: "Choose about comments", text: "Tick Keep comments if you still need them." },
			{ name: "Run it", text: "Press Run HTML Minifier. The size before and after stands below the result." },
			{ name: "Save the file", text: "Copy the result or download minified.html." },
		],
	},
	faqs: [
		{ question: "Does minified HTML help with Google?", answer: "Not by itself. Speed plays a small part in ranking, and a few saved kilobytes of HTML rarely change it." },
		{ question: "Will my inline JavaScript still work?", answer: "Yes. Script elements are copied without any change, including line breaks and // comments." },
		{ question: "Why are closing tags and quotes not removed?", answer: "HTML allows leaving out some of them, such as </li>. It saves little and makes mistakes hard to find, so they stay." },
		{ question: "Can I minify a template with PHP, Vue or Jinja marks?", answer: "Marks inside text and quoted attributes pass through. Code that contains < or > outside of quotes can be taken for a tag, so minify the finished page instead." },
	],
	seoDescription: "Make HTML smaller without moving anything on the page. Comments and spare spaces go, the space between two links stays, pre and script are not touched.",
};

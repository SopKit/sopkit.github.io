import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Make a style sheet smaller by removing what browsers do not need: comments, line breaks, indentation and the last semicolon of each block. The example on this page goes from 116 to 78 bytes, which is 32.8% less.

## A space that must stay

In CSS some spaces have a meaning. ".button :hover" matches things inside a button that are under the mouse. ".button:hover" matches the button itself. A minifier that deletes the space changes the design without any error. The same is true for calc(100% - 2rem), where the spaces around the minus are required, and for font: 1rem/1.5 "Open Sans". This tool keeps them.

Text in quotes, data: addresses and comments that begin with /*! are copied unchanged. The last kind is used for licences, which often have to remain in the file.

## What it does not do

It changes the writing and never the rules. #ffffff stays #ffffff, two blocks with the same selector are not joined, and rules that no page uses are not removed. Tools such as Lightning CSS or cssnano go further in a build and need your whole project for it. For a widget, an email template or a snippet, this step is enough.

## How much it helps

Most servers compress CSS with gzip or Brotli, and compression already makes repeated spaces cheap. After it, the gain from minifying is usually much smaller than the percentage shown here. The larger gain comes from sending less CSS in the first place. The Coverage tab in the developer tools of Chrome shows how much of a file a page uses.

Keep the original. Edit that file, and minify again before you upload.`,
	features: [
		"Removes comments, line breaks and needless signs",
		"Keeps spaces that change the meaning of a selector or of calc()",
		"Leaves quoted text, data: addresses and /*! comments alone",
		"Shows the bytes before and after",
		"Accepts modern CSS with variables, nesting and container queries",
	],
	howToUse: {
		name: "How to minify CSS",
		steps: [
			{ name: "Paste the CSS", text: "Put the content of your .css file into Input." },
			{ name: "Run it", text: "Press Run CSS Minifier." },
			{ name: "Look at the size", text: "The second result shows bytes and percent." },
			{ name: "Save", text: "Download minified.css and keep the original for later changes." },
		],
	},
	faqs: [
		{ question: "Does minifying change how my page looks?", answer: "No. The rules, their order and their values stay the same." },
		{ question: "Can I get the readable version back?", answer: "The CSS beautifier restores line breaks and indentation. Comments are lost." },
		{ question: "Does it accept SCSS or Less?", answer: "No. Compile those to CSS first, because // comments and nested rules follow other laws there." },
		{ question: "Should I minify inline styles too?", answer: "It saves little. Look first at style sheets that every page loads." },
	],
	seoDescription: "Minify CSS without breaking selectors or calc(). Removes comments and spaces, keeps licence comments, and shows how many bytes were saved.",
};

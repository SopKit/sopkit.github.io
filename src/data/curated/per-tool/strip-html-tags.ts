import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Remove HTML tags and keep the text. Paragraphs stay paragraphs, list items get a hyphen, and &nbsp; or &ndash; become the real characters.

## More than deleting everything in brackets

A search for <.*?> removes tags, and with them the structure: "<li>Parking</li><li>Wheelchair access</li>" becomes ParkingWheelchair access. This tool reads the HTML as a browser does. Headings and paragraphs get an empty line, <br> a line break, table cells a tab, and list items a line of their own.

It also knows what is not text. The content of <script>, <style> and <template> is code and goes away completely. A sentence such as "a < b and c > d" has no tag in it and stays whole.

## Example

<h2>Opening hours</h2><p>Monday to Friday, 9&nbsp;am &ndash; 6&nbsp;pm.<br>See the <a href="https://example.com/map">map</a>.</p> gives the heading, an empty line, "Monday to Friday, 9 am – 6 pm." and below it "See the map." With Write the address after each link, the last line reads "See the map (https://example.com/map)."

Below the result you see how many tags were removed.

## Uses

- The plain text part of a newsletter
- Product texts from a shop system for a price list
- Counting the words of a page without its code
- Text for a program that reads aloud

Do not use this to make input from strangers safe. A cleaner for that purpose has to work on the server or in the page that shows the text, and it should be a tested library such as DOMPurify.`,
	features: [
		"Keeps paragraphs, lists and table rows apart",
		"Decodes all HTML entities",
		"Drops scripts, styles and templates with their content",
		"Leaves < and > in normal sentences alone",
		"Can write link addresses in brackets",
	],
	howToUse: {
		name: "How to remove HTML tags",
		steps: [
			{ name: "Paste the HTML", text: "A whole page or a part of it." },
			{ name: "Decide about links", text: "Switch on Write the address after each link if readers need them." },
			{ name: "Press Remove tags", text: "The plain text and the number of tags appear." },
			{ name: "Copy or save", text: "Take the text or download plain-text.txt." },
		],
	},
	faqs: [
		{ question: "Is the text of hidden elements removed?", answer: "No. The tool cannot know what a style sheet hides." },
		{ question: "Are comments removed?", answer: "Yes, <!-- ... --> goes with its content." },
		{ question: "Can I keep bold and links?", answer: "Convert to Markdown instead, which keeps both." },
		{ question: "Does it load pictures from the HTML?", answer: "No. The code is only read, and nothing in it is loaded or run." },
	],
	seoDescription: "Strip HTML tags and keep readable text: paragraphs, lists and tables stay apart, entities are decoded, scripts and styles are dropped.",
};

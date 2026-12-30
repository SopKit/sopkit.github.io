import type { ManualToolContent } from "../../tool-manual-content";

// Written from HtmlExtractorTool.tsx (link) and htmlLinks in src/lib/text/html-extract.ts. Results were read from the running page.
// Sources: developers.google.com/search/docs/crawling-indexing/qualify-outbound-links, html.spec.whatwg.org (rel=noopener)
export const content: ManualToolContent = {
	whatItIs: `Paste the source of a page and get the href of every link, together with the text a visitor clicks on and the rel and target values. With the address of the page filled in, short links such as /about become complete ones.

## One menu, five kinds of link

HTML holds more than one sort of address. With https://shop.example.com/uk/ entered as Address of the page:

- /tea becomes https://shop.example.com/tea, because a slash at the start means the root of the site
- ../about becomes https://shop.example.com/about, one folder up
- #top becomes https://shop.example.com/uk/#top, a place on the same page
- //cdn.example.net/f.pdf becomes https://cdn.example.net/f.pdf
- tel: and mailto: links stay as they are

If the source has a base tag, that wins, just as it does in a browser. A link whose only content is a picture is listed with the alternative text of the picture, and "no text" marks a link that a screen reader cannot announce.

## Checking the links of a page

Show narrows the list to links to other sites, links inside the site, or contact links. For outgoing links, the line below the address tells you how the link is marked:

- rel: nofollow, sponsored or ugc is a hint to search engines. Google asks for sponsored or nofollow on paid links and ugc on links written by users
- target: _blank opens a new tab. Current browsers then cut the connection to your page by themselves, which rel="noopener" had to do before

List each address once is on at first. Turn it off to see every occurrence, for example when the same page is linked with ten different texts.

## The source is not always the page

Ctrl+U shows the HTML as the server sent it. On pages built by JavaScript, the menu or the product list may be missing there. In that case open the developer tools with F12, right-click the html element under Elements, choose Copy and then Copy outerHTML, and paste that.

Links that only exist as a script, such as a button with onclick, have no href and are not listed. href="javascript:void(0)" is, so you can see where a page uses it.`,
	features: [
		"href, link text, rel and target of every a and area element",
		"Complete addresses from the page address or a base tag",
		"Filter for other sites, the same site or contact links",
		"Alternative text for picture links, and a mark for links without text",
		"Upper and lower case in addresses kept apart",
		"Copy as a list or save as CSV",
	],
	howToUse: {
		name: "How to extract links from HTML",
		steps: [
			{ name: "Get the HTML", text: "Open the page, press Ctrl+U (Cmd+Option+U on a Mac) and copy everything, or save the page and open the file here." },
			{ name: "Fill in the address", text: "Put the address of that page into Address of the page, or short links stay short." },
			{ name: "Filter", text: "Choose under Show which links you need." },
			{ name: "Save", text: "Copy list gives the addresses only. Download .csv adds text, rel and target." },
		],
	},
	faqs: [
		{ question: "How do I get all href values with JavaScript?", answer: "In the browser console: [...document.links].map(a => a.href).join(\"\\n\"). It reads the page as it is now, including parts added by scripts." },
		{ question: "Can I just enter a URL?", answer: "No. Browsers do not let one website read another, and this tool has no server that could fetch the page. Paste the source instead." },
		{ question: "Does it find broken links?", answer: "It lists them but does not visit them. Take the list to a link checker." },
		{ question: "Are links from the link tag in the head included?", answer: "No, only links a visitor can click. The canonical address and the icons are shown by the HTML metadata extractor." },
	],
	seoDescription: "Paste HTML and list every href with its link text, rel and target. Short links like /about become full addresses, and outgoing links can be shown alone.",
};

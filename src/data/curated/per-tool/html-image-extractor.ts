import type { ManualToolContent } from "../../tool-manual-content";

// Written from HtmlExtractorTool.tsx (image) and htmlImages in src/lib/text/html-extract.ts. Results were read from the running page.
export const content: ManualToolContent = {
	whatItIs: `Paste HTML and get the address of every picture the page mentions, not only those in img tags. For each one you see where it was found and, for img tags, the alternative text and the size.

## Where a page keeps its pictures

One photo often has several files behind it. This is the result for a short piece of HTML with https://shop.example.com/blog/ as the address of the page:

- https://shop.example.com/img/tea.jpg from an img tag, alt: Tea cups
- https://shop.example.com/img/tea-480.jpg from srcset, 480w
- https://shop.example.com/img/tea-960.jpg from srcset, 960w
- https://shop.example.com/img/shop.jpg from data-src, loaded later, no alt text
- https://shop.example.com/share.png from og:image

480w and 960w are widths in pixels. The browser picks the file that fits the screen, so when you want the best quality, take the one with the largest number.

data-src is a habit of pages that load pictures while you scroll. The img tag then holds a tiny placeholder at first, and the real address stands in this second attribute. og:image is the picture that WhatsApp or Facebook shows when somebody shares the page, and it often appears nowhere on the page itself.

Also read are picture sources, SVG images, video posters, icons in the head, and background pictures in a style attribute.

## What stays hidden

Background pictures from a style sheet are not in the list, even if the style sheet stands in a style element of the same page. The same goes for pictures that a script adds later. For those, copy the finished page out of the developer tools, or look at the Network panel with the filter Img.

An entry that starts with data: is a complete small picture written into the HTML. Paste it into the address bar of a browser to see it.

## Two uses besides collecting files

Read down the list and look for "no alt text": those pictures say nothing to blind visitors and to search engines. "Empty alt text (decoration)" is correct for lines and ornaments, and wrong for a product photo.

Compare the lists of an old and a new version of a page, and a forgotten picture shows up at once. Before you reuse a picture from someone else's site, check its licence; that a file can be downloaded does not make it free.`,
	features: [
		"img, srcset, picture, SVG, video poster, icons and inline backgrounds",
		"Pictures that load later, from data-src and similar attributes",
		"Sharing pictures from og:image and twitter:image",
		"Shows alternative text, width and height of img tags",
		"Turns short addresses into full ones",
		"List or CSV with the kind of each entry",
	],
	howToUse: {
		name: "How to get image URLs from HTML",
		steps: [
			{ name: "Copy the source", text: "Press Ctrl+U on the page and copy it into HTML source, or open a saved .html file." },
			{ name: "Add the address", text: "Fill in Address of the page, so that /img/tea.jpg becomes a link you can open." },
			{ name: "Go through the list", text: "The grey line says where each address comes from." },
			{ name: "Take what you need", text: "Copy one entry with the button beside it, or the whole list." },
		],
	},
	faqs: [
		{ question: "Can it download the pictures?", answer: "No. It gives you the addresses. Open them in a tab, or feed the copied list to a download manager or to wget -i list.txt." },
		{ question: "Why are there five addresses for one picture?", answer: "The page offers it in several sizes or formats through srcset, so phones can load a small file." },
		{ question: "How do I find the picture that is shared on social media?", answer: "Look for the entry og:image. If there is none, networks choose a picture themselves or show none." },
		{ question: "The list holds only a logo. Where are the photos?", answer: "They are probably loaded by a script. Press F12, copy the outerHTML of the html element and paste that." },
	],
	seoDescription: "Paste HTML and list every image address: img, srcset, lazy-loaded pictures, backgrounds and og:image. Missing alt text is marked, short paths are completed.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Written from resourceHints() in lib/engines/seo.js.
// Sources: MDN pages for rel=preconnect, dns-prefetch, preload, prefetch and modulepreload
export const content: ManualToolContent = {
	whatItIs: `Paste the addresses, choose preconnect, preload or another hint, and copy the link tags for the head of your page. The same hints are also written as an HTTP Link header. The attributes that people forget, as, type and crossorigin, are added for you.

A resource hint tells the browser about a file or a server before it would find out by itself. Used on the one or two things that hold up a page, it saves real time. Used on everything, it slows the page down, because each hint competes with the files that matter.

## Which hint fits?

- preconnect opens the connection to another site early: address lookup, handshake and encryption. For a server you will certainly need in the first moments, such as a font or image host.
- dns-prefetch does only the address lookup. Cheap, so it suits servers that may be needed later.
- preload fetches one file now, at high priority. For something the browser discovers late, typically a font named inside a stylesheet or a hero image set in CSS.
- modulepreload is the version for JavaScript modules.
- prefetch fetches a file at low priority for the next page. Not every browser supports it, so treat any gain as a bonus.

preconnect and dns-prefetch are pointless for your own domain, since the connection to it is already open. Only the origin is used, so https://cdn.example.com/lib/app.js becomes https://cdn.example.com.

## The font that downloads twice

Choose preload, pick font and enter /fonts/body.woff2. The result is:

- <link rel="preload" href="/fonts/body.woff2" as="font" type="font/woff2" crossorigin>

The last word matters, even for a font on your own server. Browsers request fonts in a special mode, and a preload without crossorigin does not match that request. The file is then fetched a second time and the hint has made things worse. With crossorigin attribute on Automatic, the word is added for fonts and for data loaded with fetch.

A preload also needs the right as value. Without it the browser cannot set the priority or reuse the file.

## Google Fonts needs two lines

The stylesheet comes from fonts.googleapis.com and the font files from fonts.gstatic.com. Enter both as preconnect and only the second gets crossorigin, because only the fonts are requested in that mode.

## Did it help?

Open the Network panel of the developer tools, reload with the cache disabled, and see whether the file now starts earlier. If the Console says that a preloaded resource was not used within a few seconds of the load event, the hint is wasted: the address differs slightly, the as value is wrong or the page does not need the file. Remove it.

A fair limit is three or four preloads and as many preconnects. If a page needs more than that, loading fewer files will help more than hinting at them.`,
	features: [
		"Tags for preconnect, dns-prefetch, preload, prefetch and modulepreload",
		"Adds as, the font type and crossorigin where they belong",
		"Several addresses at once, with duplicates removed",
		"Reduces preconnect addresses to their origin",
		"HTML tags and an HTTP Link header from the same input",
		"Rejects relative addresses that cannot work, with the reason",
	],
	howToUse: {
		name: "How to create resource hint tags",
		steps: [
			{ name: "List the addresses", text: "One per line in the Input box. Use full addresses for other sites and paths such as /fonts/body.woff2 for your own files." },
			{ name: "Choose the hint", text: "Pick it under Resource hint. For preload, also say what the file is." },
			{ name: "Leave crossorigin alone", text: "Automatic suits nearly every case. Change it only if your server needs credentials." },
			{ name: "Copy one form", text: "Press Generate tags and use either the HTML or the header, not both." },
		],
	},
	faqs: [
		{ question: "What is the difference between preload and prefetch?", answer: "preload is for the page being opened now and has high priority. prefetch is for a page the visitor may open next and waits until the browser is idle." },
		{ question: "Should I use preconnect or dns-prefetch?", answer: "preconnect for one or two servers the page needs at once, dns-prefetch for the rest. An unused preconnect costs the visitor a connection for nothing." },
		{ question: "Why is crossorigin needed on a font preload?", answer: "Fonts are always requested in anonymous CORS mode. If the preload does not say the same, the browser treats it as a different request and downloads the font again." },
		{ question: "Where do resource hints go?", answer: "High in the head, before the stylesheets and scripts they are meant to beat. As an HTTP header they arrive even earlier." },
		{ question: "Can too many hints slow a page?", answer: "Yes. Preloaded files take bandwidth from the rest of the page, so hint only at what is needed first." },
	],
	seoDescription: "Generate preconnect, dns-prefetch, preload and prefetch tags with the right as, type and crossorigin values, plus the matching HTTP Link header.",
};

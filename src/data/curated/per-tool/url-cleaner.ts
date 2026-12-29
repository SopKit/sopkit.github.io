import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Remove the tracking parts from a link and keep what the page needs. "https://example.com/tool?name=SopKit&utm_source=sample#result" becomes "https://example.com/tool?name=SopKit#result", and the tool lists what it took out.

## What counts as tracking

Everything after the question mark is a list of parameters. Some decide what you see, such as an article number or a search word. Others only tell the site where you came from:

- utm_source, utm_medium, utm_campaign and their relatives, from newsletters and adverts
- fbclid from Facebook, gclid from Google Ads, msclkid from Microsoft Ads
- igsh from Instagram and si from YouTube and Spotify, which mark who shared the link
- mc_eid and similar codes, which can stand for one person on a mailing list

The last two groups are the ones to care about. If you post a link with such a code, everyone who opens it can be connected to you or to the mail you got.

## What stays

The video number v and the start time t of YouTube, page numbers, filters and language settings are not touched. Neither is the part after #. The order of the remaining parameters and their exact spelling stay the same, because some shops sign their addresses and refuse a changed one.

## Your own rules

Remove as well takes extra names, for example ref, which is tracking on one site and content on another. Never remove protects a name. Remove all query parameters is the hard way and breaks most search and shop links.

## Short links

A short link such as bit.ly/abc holds no parameters. The tracking sits behind it, and the tool does not open addresses. Open the short link yourself, copy the final address and clean that one.`,
	features: [
		"Knows the usual codes of Google, Meta, Microsoft, YouTube, Instagram, Spotify and mail services",
		"Cleans many links at once, one on each line",
		"Shows the removed names",
		"Your own lists of names to remove or to keep",
		"Leaves the rest of the address exactly as it was",
	],
	howToUse: {
		name: "How to clean a link",
		steps: [
			{ name: "Paste the links", text: "Enter one address on each line." },
			{ name: "Add your own names", text: "Fill in Remove as well or Never remove if a site needs it." },
			{ name: "Run it", text: "Press Run and look at the Removed list." },
			{ name: "Try the link", text: "Open the clean address once before you share it." },
		],
	},
	faqs: [
		{ question: "Is it safe to remove utm parameters?", answer: "Yes. They only feed statistics. The page is the same without them." },
		{ question: "What is fbclid?", answer: "A code Facebook adds to every outgoing link, so that a site with its pixel can connect the visit to the click." },
		{ question: "Does cleaning a link remove cookies?", answer: "No. It changes only the text of the address." },
		{ question: "Should I clean affiliate links?", answer: "The person who recommended the product is paid through such a code. Removing it takes the commission away, so that is your decision." },
	],
	seoDescription: "Remove utm, fbclid, gclid, igsh, si and other tracking codes from links. Cleans many at once, shows what was removed and keeps the needed parts.",
};

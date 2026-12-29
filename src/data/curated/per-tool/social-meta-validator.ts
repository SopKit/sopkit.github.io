import type { ManualToolContent } from "../../tool-manual-content";

// Written from socialMeta() in lib/engines/seo.js.
// Sources: ogp.me, developers.facebook.com/docs/sharing/webmasters, linkedin.com/help/linkedin/answer/a521928
export const content: ManualToolContent = {
	whatItIs: `Paste the HTML of a page to see which Open Graph and Twitter card tags it has, which are missing, and which would break the preview when someone shares the link. Each problem is listed with the reason, so you know whether it is worth fixing.

It works on code, not on a live address. That makes it useful before a page is public, when Facebook's own debugger cannot reach it.

## Broken, or just missing?

The report keeps two lists because the difference matters.

To fix holds things that stop a preview from working: an image address that is not complete, or a card type X does not know. Worth checking holds tags that are absent but have a fallback. Facebook assumes the type "website" when og:type is missing, and it can guess a title from the page. The guess is often a menu label or the site name, which is why you write the tag.

Try this pair of lines:

- og:image set to /a.png
- twitter:card set to big

Both land under To fix. The first needs its full address, https://example.com/a.png, because the service that builds the preview does not work out your domain for you. The second has to be summary, summary_large_image, app or player.

## The tags that carry the preview

og:title, og:type, og:image and og:url are the four the protocol requires. og:description is optional but shown by most apps, and og:image:alt describes the picture for people who cannot see it. twitter:card has no Open Graph equivalent, so it must be added separately; for the title, description and image, X can use the og: versions.

## Tags are right, preview is still old

Facebook stores the image and text it found the first time. After you change them, enter the address in Facebook's Sharing Debugger, which reads the page again. LinkedIn's Post Inspector does the same job for LinkedIn. If the picture itself changed, giving the file a new name is the surest way to get past every cache, since images are stored by address.

Look at og:url as well. Facebook adds up likes and shares under that address, so an og:url copied from a test site or another page sends the count to the wrong place.

## What pasted code cannot show

The picture is not downloaded, so its size, file type and whether it exists are not checked. Facebook asks for at least 200 by 200 pixels and recommends 1200 by 630. Tags that JavaScript adds after loading are absent from the page source. A service that reads only the source will miss them too, so put these tags in the HTML your server sends.`,
	features: [
		"Lists nine Open Graph and X card values, present or missing",
		"Separates faults that break a preview from optional gaps",
		"Catches relative image addresses and unknown card types",
		"Reports tags written twice with different values",
		"Runs on unpublished and password-protected pages",
		"Gives a plain-text report you can copy into a ticket",
	],
	howToUse: {
		name: "How to validate Open Graph and Twitter tags",
		steps: [
			{ name: "Get the page source", text: "Open the page, choose View page source and copy at least the part between <head> and </head>." },
			{ name: "Paste and check", text: "Put it in the Input box and press Check tags." },
			{ name: "Start with To fix", text: "Correct those lines first. They are the ones that lose you the picture." },
			{ name: "Refresh the services", text: "Once the page is live, enter it in Facebook's Sharing Debugger and LinkedIn's Post Inspector." },
		],
	},
	faqs: [
		{ question: "Which Open Graph tags are required?", answer: "The protocol names four: og:title, og:type, og:image and og:url. In practice add og:description as well, because most previews show it." },
		{ question: "Do I need Twitter tags if I have Open Graph tags?", answer: "You need twitter:card, because it selects the layout. X can take the title, description and image from the og: tags." },
		{ question: "Why does the wrong image show when I share my link?", answer: "Either og:image is missing and the service picked one itself, or it is showing a stored copy. Correct the tag, then run the address through Facebook's Sharing Debugger or LinkedIn's Post Inspector." },
		{ question: "Can this check a page by its URL?", answer: "No, it reads pasted HTML only. The Meta Tag Checker on this site fetches a public address and reports four of these tags." },
		{ question: "Do Open Graph tags improve Google rankings?", answer: "They are not described as a ranking factor. Google does list og:title among the sources it may use when it builds the title of a result." },
	],
	seoDescription: "Paste HTML to check og:title, og:image, og:url, twitter:card and more. Shows what breaks a share preview and what is optional. Does not load the image.",
};

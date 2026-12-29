import type { ManualToolContent } from "../../tool-manual-content";

// Written from OpenGraphGenerator.tsx and lib/seo-tools/head-tags.ts, tested in tests/unit/open-graph-generator.test.ts.
// Sources: ogp.me; developers.facebook.com/docs/sharing/webmasters and /images; linkedin.com/help/linkedin/answer/a521928
export const content: ManualToolContent = {
	whatItIs: `Open Graph tags decide the title, text and picture that appear when your link is pasted into WhatsApp, Facebook, LinkedIn, Slack and similar apps. Fill in the boxes and copy the tags into the head of your page.

## The four that are required

The protocol was published by Facebook and is described at ogp.me. It asks for four properties on every page:

- og:title, without your site name in it
- og:type, such as website or article
- og:image, the full address of the picture
- og:url, the permanent address of the page

A description, a site name and a description of the picture are recommended. If one of the four is empty, the generator says so under To fix.

## Getting the picture right

Most disappointing previews come down to the image. The published figures:

- Facebook refuses anything under 200 by 200 pixels, and shows a small thumbnail instead of a wide picture below 600 by 315.
- Facebook recommends 1200 by 630 or larger, and no more than 8 MB.
- LinkedIn asks for 1200 by 627 and up to 5 MB.
- Both work with a shape of about 1.91 to 1.

One file of 1200 by 630 pixels therefore serves everyone. Fill in the width and height too. Facebook can then lay out the picture for the very first person who shares the link, before it has finished downloading the file.

Enter 1080 and 1080, the usual Instagram square, and the generator points out that 1.00:1 is far from 1.91:1. Expect the top and bottom to be cropped in a wide card, so keep faces and words near the middle.

## Choosing a type

website suits a home page, a shop category or a landing page. article is for a post with a date and an author. The protocol also defines video, music, book and profile types. If you are unsure, website is safe, and it is what is assumed when the tag is missing.

## Small things that go wrong

- A relative address. /images/cover.jpg means nothing to a server reading your page from outside.
- name= in place of property=. Open Graph uses property, unlike the description tag next to it.
- A locale written en-IN. The format is en_IN, with an underscore.
- An image behind a login or blocked by robots.txt. If the crawler cannot fetch it, there is no picture.

## After you publish

Apps keep the first version they see. When you change the tags later, run the address through Facebook's Sharing Debugger to refresh Facebook. A new picture should get a new file name, because images are remembered by address.

The preview on this page shows which text goes where. It does not load your picture, and it does not copy the exact design of any app, since each one draws its own card and changes it when it likes. X reads one extra tag, twitter:card, which is made on a separate page.`,
	features: [
		"All required and recommended Open Graph properties in the right order",
		"Checks image size against Facebook's and LinkedIn's published figures",
		"Catches relative addresses and wrongly written locales",
		"Nine page types, including article, book, video and music",
		"Escapes quotes and symbols in titles",
		"Preview of the card layout without contacting your server",
	],
	howToUse: {
		name: "How to create Open Graph tags",
		steps: [
			{ name: "Fill the required part", text: "Enter Title, Type, Page address and Image address." },
			{ name: "Add the picture size", text: "Fill in Image width (px) and Image height (px). Advice appears if the size will cause trouble." },
			{ name: "Complete the rest", text: "Add a Description, Image description, Site name and Locale." },
			{ name: "Copy and publish", text: "Press Copy tags, paste them into the head of the page, and share the live link with yourself as a test." },
		],
	},
	faqs: [
		{ question: "What size should an Open Graph image be?", answer: "1200 by 630 pixels. It meets the recommendation of both Facebook and LinkedIn, and other apps scale it down." },
		{ question: "Why does WhatsApp not show my image?", answer: "First check that og:image is a full https address that opens in a private browser window. If it does, make the file smaller and give it a new name, because the old result may be stored." },
		{ question: "Where do I put Open Graph tags?", answer: "In the head section of the page, in the HTML the server sends. Tags added later by JavaScript may be missed by the services that read the page." },
		{ question: "Is og:title the same as the title tag?", answer: "They can hold the same words. The title tag serves browsers and search engines, while og:title serves shared links and can be more conversational." },
		{ question: "Does every page need its own tags?", answer: "Each page that people may share does. If they all repeat the home page's tags, every shared link looks identical." },
	],
	seoDescription: "Create og:title, og:image, og:url and other Open Graph tags. Checks image size against Facebook's and LinkedIn's published limits and catches bad addresses.",
};

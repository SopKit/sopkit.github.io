import type { ManualToolContent } from "../../tool-manual-content";

// Written from UTMBuilderTool.tsx and src/lib/text/utm.ts, tested in tests/unit/url-net-tools.test.ts.
// Sources: support.google.com/analytics/answer/10917952 (parameters), support.google.com/analytics/answer/9756891 (channels)
export const content: ManualToolContent = {
	whatItIs: `Enter the address of your page, say where you will post it, and copy a link that tells Google Analytics where each visitor came from. You also get a QR code of the link and can tag several pages in one go.

Without such a link, a click from a newsletter, an app or a PDF often lands in the report as "direct", because those programs do not tell your site where the visitor was.

## What goes into which field

- Source is who sends the visitor: newsletter, instagram, partner_site.
- Medium is the kind of traffic: email, social, cpc.
- Campaign is the occasion: spring_sale.
- Content tells two links in the same mail apart, for example top_button and footer.
- Term was made for the keyword of a paid search ad.
- Campaign ID connects cost data that you import into Analytics.

Google asks for the first three in every link. A missing one appears as "(not set)" in reports.

## An example with a printed menu

A café puts a QR code on its tables. The page is https://example.com/menu?table=4#drinks. With the source "table card", the medium "qr", the campaign "Summer Menu" and the switch for lower case turned on, the result is:

https://example.com/menu?table=4&utm_source=table_card&utm_medium=qr&utm_campaign=summer_menu#drinks

Three details in it are easy to get wrong by hand. The page's own parameter table=4 stays. The new ones begin with & and not with a second question mark. And they stand in front of #drinks, since nothing behind a # reaches the server.

## The medium decides the channel

Google Analytics 4 sorts visits into channels by fixed rules, and most of them look at the medium. The page shows the channel while you type. email gives Email, social gives Organic Social, and sms gives SMS. A word of your own such as bio, post or qr gives Unassigned. That is no loss for a poster, because you can still filter by source, but for social posts it means they are missing from the social channel. For paid ads, the answer also depends on lists of sites that Google keeps, so the page names the possible channels and not a single one.

## Keep the spelling the same

Analytics treats Newsletter and newsletter as two sources. Turn on the switch for lower case to rule that out. Write down the words your team uses. Three people who invent their own names will produce email, e-mail and mail in the same month.

## Where not to use them

Do not tag links from one page of your own site to another. A click on such a link can hide the real source of the visit. Do not put names or e-mail addresses into a value either: Google forbids personal data in Analytics, and everybody who receives the link can read it.

Tagged links are long. If that bothers you in print, use the QR code. This page does not shorten links.`,
	features: [
		"Source, medium, campaign, content, term and campaign ID",
		"Shows the GA4 channel that your medium leads to",
		"Keeps the parameters and the # part of your address",
		"Several addresses at once, one per line, with a CSV file",
		"Can write values in lower case with _ for spaces, so that reports are not split",
		"QR code of the finished link as a PNG",
	],
	howToUse: {
		name: "How to build a UTM link",
		steps: [
			{ name: "Enter the page", text: "Paste it into Address of your page. For several pages, use one line each." },
			{ name: "Choose the place", text: "Press a button under Where will you share it?, such as Newsletter, or fill in Source and Medium yourself." },
			{ name: "Name the campaign", text: "Write the occasion into Campaign, and add Content if one message holds several links." },
			{ name: "Check the channel", text: "Read the line Google Analytics 4 channel for this medium and change the medium if it says Unassigned." },
			{ name: "Copy and try it", text: "Press Copy link and open the link once. Some sites drop parameters when they redirect, so look if they are still in the address bar." },
		],
	},
	faqs: [
		{ question: "What should I use for an Instagram bio link?", answer: "Source instagram and medium social. A medium such as bio is not in Google's list and ends up in Unassigned. Put the word bio into Content." },
		{ question: "Do UTM parameters hurt SEO?", answer: "Hardly, if the page has a canonical link to its plain address. Use them in mails, ads and posts, and not for links inside your site." },
		{ question: "Do I need UTM links for Google Ads?", answer: "Usually not. With auto-tagging, Google Ads adds its own gclid parameter and Analytics reads the campaign from it." },
		{ question: "Can visitors see the parameters?", answer: "Yes, in the address bar. Do not write anything into them that a customer should not read." },
		{ question: "Does this work with Matomo or Plausible?", answer: "Yes, both read utm_ parameters. The channel line on this page applies to Google Analytics 4 only." },
		{ question: "Where do I see the results?", answer: "In Google Analytics 4, open Reports, then Acquisition, then Traffic acquisition, and choose Session source / medium." },
	],
	seoDescription: "Build UTM campaign links for one or many pages, with a QR code. Shows the Google Analytics 4 channel your medium leads to and keeps existing parameters.",
};

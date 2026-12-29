import type { ManualToolContent } from "../../tool-manual-content";

// Written from CookieConsentGenerator.tsx and src/lib/privacy/consent-snippet.ts. Valid consent: EDPB Guidelines 05/2020 (edpb.europa.eu), CJEU C-673/17 Planet49.
// Global Privacy Control: oag.ca.gov/privacy/ccpa/gpc. Consent Mode v2 signals: developers.google.com/tag-platform/security/guides/consent
export const content: ManualToolContent = {
	whatItIs: `Fill in the form and copy the code of a cookie banner that asks before statistics or advertising scripts run. The banner needs no account, no monthly plan and no outside server: it is one block of HTML, CSS and JavaScript that you paste into your pages.

## A banner alone changes nothing

This is the part that most free banners leave out. A box with an Accept button is decoration if Google Analytics has already loaded behind it. So there are two pieces of code. The first is the banner. The second shows how to mark your own scripts:

<script type="text/plain" data-consent="analytics" src="...">

A browser does not run a script of the type text/plain. When the visitor says yes to statistics, the banner turns the marked scripts into real ones. After a no they stay asleep. Go through your templates and change every script for statistics, advertising, video and maps this way, or remove it.

We tested the generated code on a page of its own. Before any click, and after Reject all, the marked scripts did not run. With only statistics ticked, the statistics script ran and the marketing script did not. When consent was taken back, the page reloaded without either.

## What European rules ask for

The data protection authorities of the EU have described valid consent in their guidelines 05/2020, and the generator follows them:

- Nothing is ticked in advance.
- Scrolling on does not count as a yes, so the text never says "by continuing you agree".
- Reject all is as large and as easy to reach as Accept all.
- Each purpose can be chosen by itself.
- Changing your mind is one click away. Add the "Cookie settings" link from the second piece of code to your footer.

Strictly necessary cookies, such as a shopping basket or a login, need no consent. If you have nothing else, you need no banner either.

## Three switches explained

Respect Global Privacy Control: some browsers send a signal that means "do not sell or share my data". Businesses under California's privacy law must honour it. With the switch on, returning visitors with this signal get no marketing scripts.

Google Consent Mode v2: tells Google's tags whether they may store cookies. All four signals start as denied. It is needed for Google Ads audiences in the European Economic Area, and useless without Google tags.

Ask again after: consent does not last for ever. The French authority recommends asking again after about 6 months, which is the default here.

## Limits

The choice is stored in the visitor's browser under the name cookie-consent. You get no central record of who agreed. If your authority or your advertising partner wants proof of consent, or if you take part in the IAB framework, you need a consent management service. The texts are drafts and not legal advice: name the services you use in your privacy policy, and translate the banner for your visitors.`,
	features: [
		"Keeps marked scripts off until the visitor agrees",
		"Accept and reject buttons of the same size, nothing pre-ticked",
		"Working preview of the generated code in the page",
		"Four positions, light and dark colours, your own button colour",
		"Optional Google Consent Mode v2 signals",
		"Remembers a no as well as a yes, for 3, 6 or 12 months",
	],
	howToUse: {
		name: "How to add a cookie banner to a website",
		steps: [
			{ name: "Describe your site", text: "Fill in the name, the address of your privacy policy and the Text." },
			{ name: "Pick the purposes", text: "Under What needs permission, switch on only what your site uses." },
			{ name: "Try the banner", text: "Press its buttons under Try it. Show banner again starts over." },
			{ name: "Paste the banner code", text: "Copy the first block to the start of the head of every page." },
			{ name: "Change your scripts", text: "Rewrite your tags as the second block shows, and add the Cookie settings link to the footer." },
		],
	},
	faqs: [
		{ question: "Does my website need a cookie banner?", answer: "In the EU and the UK, yes, if it uses cookies or similar storage that are not strictly necessary, such as statistics or adverts. A site with only a login or basket cookie needs none." },
		{ question: "Is this banner enough for the GDPR?", answer: "It covers the asking and the blocking. You still need a privacy policy, a legal basis for each purpose and contracts with your service providers." },
		{ question: "How do I check that it works?", answer: "Open your site in a private window, press Reject all, and look at the Network tab of the developer tools. No request to analytics or advertising hosts should appear." },
		{ question: "Does it work with WordPress?", answer: "Yes, if you can put code into the head of your theme. Plugins that add their own tracking must be changed too, and that is easier with a consent plugin." },
		{ question: "Can I use it with Google Tag Manager?", answer: "Mark the Tag Manager script itself, or switch on Consent Mode and set the consent checks inside Tag Manager." },
		{ question: "Do Indian websites need a banner?", answer: "India's DPDP rules on notice and consent apply from May 2027 and concern personal data in general. If you also serve people in Europe, the EU rules apply to you already." },
	],
	seoDescription: "Generate a cookie banner that keeps analytics and ad scripts off until visitors agree, with equal accept and reject buttons. You must mark your own scripts.",
};

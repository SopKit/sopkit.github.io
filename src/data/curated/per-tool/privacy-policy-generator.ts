import type { ManualToolContent } from "../../tool-manual-content";

// Sources: gdpr-info.eu/art-13-gdpr, oag.ca.gov/privacy/ccpa, DPDP Act 2023 ss. 5, 6, 8, 11-14
// and the PIB backgrounder on the 2025 Rules, support.google.com/adsense/answer/1348695.
export const content: ManualToolContent = {
	whatItIs: `Tick what your site does with visitor data and this page writes a privacy policy that covers those things and nothing else. It is a first draft for a small site or app, not legal advice, and a lawyer should read it if you handle sensitive data or sell across borders.

## The policy has to be true

Most template policies describe accounts, newsletters and ad partners whether or not the site has them. That is a problem in its own right: a policy is a statement about your conduct, and regulators act on false ones. So each practice here is a tick box, and an unticked box adds no text.

The size of the result shows it. A site with only server logs, for visitors outside the regions with extra sections, gets six short sections and about 175 words. Add a contact form, Google Analytics and European visitors, and the same site needs eight sections and about 460 words.

## Work out what you collect first

Open your site in a private window with the browser's developer tools on the Network tab, and reload. Every company name in that list receives the visitor's IP address. Typical finds are fonts, video players, chat widgets, a tag manager and an ad network. Then list the places where people type something: contact form, checkout, comments, sign-up. Those two lists are your ticks.

Almost every site needs Server logs, because hosting companies record IP addresses even for a single static page.

## What the regional boxes add

- EU, EEA or UK adds a legal ground for each practice, the rights to access, correct, erase, restrict, object and move data, a line about storage in other countries, and where to complain. You must fill in the countries and the safeguard yourself, because only your providers' contracts say what they are.
- California adds the rights to know, correct, delete and limit, and a choice between saying you do not sell or share data and offering an opt-out link. The CCPA covers for-profit businesses above certain size limits, so many small sites are outside it.
- India adds the rights in the Digital Personal Data Protection Act, 2023: a summary of your data, correction, erasure, a nominee and a complaint route. The rules on notices and user requests take effect in May 2027.

These three are the only laws the text deals with. Brazil, Canada, Australia, other US states and rules for health or bank data are not covered.

## Promises the draft makes for you

Some sentences commit you to doing something. With the GDPR box and analytics ticked, the policy says you ask before setting optional cookies, which is false unless a consent banner holds the scripts back. The list called Before you publish names each promise of this kind. Deal with those before the page goes live.

If you use Google Analytics or AdSense, Google's own terms also require a policy that mentions its cookies. The draft includes that wording when you name the service.`,
	features: [
		"Nine practices to tick, from server logs to embedded videos",
		"Optional sections for the GDPR, the CCPA and India's DPDP Act",
		"Google's advertising cookie wording appears when AdSense is your ad network",
		"Leaves retention, countries and safeguards marked in brackets until you supply them",
		"Lists the promises you need to make true before publishing",
		"Copies as plain text, saves as .txt or prints to PDF",
	],
	howToUse: {
		name: "How to write a privacy policy for a website",
		steps: [
			{ name: "Name the site and its operator", text: "Fill in Site or app name, Who runs it and Email for privacy questions." },
			{ name: "Tick what the site does", text: "Name the analytics, ad or payment company when a box asks for it." },
			{ name: "Say how long you keep data", text: "One sentence is enough, such as deleting messages after a year." },
			{ name: "Choose the regions and Children", text: "Tick only places you serve and rules you are ready to follow." },
			{ name: "Finish the open points", text: "Fill the brackets, work through Before you publish, then link the page from your footer." },
		],
	},
	faqs: [
		{ question: "Do I need a privacy policy for a small blog?", answer: "Probably. If it uses analytics, ads, comments or a contact form, it processes personal data, and Google's terms ask for a policy when you use Analytics or AdSense." },
		{ question: "Does ticking the GDPR box make my site compliant?", answer: "No. It adds the information the law expects in a notice. You still need consent for optional cookies, contracts with your providers and a way to answer requests." },
		{ question: "Can I copy another site's policy instead?", answer: "It would describe their providers and habits, not yours, and the text belongs to them. The ticks take about as long as editing theirs." },
		{ question: "Where should the policy go?", answer: "On its own page, linked from every page footer and beside any form that asks for personal details. App stores ask for the web address of it." },
		{ question: "When do I have to update it?", answer: "When you add or drop a service that sees visitor data, start collecting something new, or enter a new region. Change the date at the top each time." },
		{ question: "Is what I type here sent anywhere?", answer: "The draft is put together in your browser and is lost when you close the tab, so copy or save it first." },
	],
	seoDescription: "Tick what your site does and get a privacy policy that says only that, with optional GDPR, CCPA and India DPDP Act sections. A draft, not legal advice.",
};

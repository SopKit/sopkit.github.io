import { bare, clean, joinWords, longDate, orGap, paragraphs, type DateStyle } from "./draft";

/**
 * Builds a privacy policy from what the owner says the site does. A section
 * appears only when its box is ticked, so the draft never claims a practice
 * the owner did not confirm.
 */
export type Practice = "logs" | "contact" | "accounts" | "newsletter" | "orders" | "comments" | "analytics" | "ads" | "embeds";

export interface PrivacyInput {
	site: string;
	url: string;
	owner: string;
	address: string;
	email: string;
	date: string;
	dateStyle: DateStyle;
	practices: Record<Practice, boolean>;
	analyticsName: string;
	adsName: string;
	paymentName: string;
	embedNames: string;
	otherProviders: string;
	retention: string;
	gdpr: boolean;
	california: boolean;
	sharesForAds: boolean;
	india: boolean;
	children: "none" | "yes";
}

export const PRACTICES: { id: Practice; label: string; hint: string }[] = [
	{ id: "logs", label: "Server logs", hint: "Nearly every host keeps these, even for a one-page site" },
	{ id: "contact", label: "Contact form or public email address", hint: "People send you a name, an address and a message" },
	{ id: "accounts", label: "User accounts", hint: "Sign-up and login" },
	{ id: "newsletter", label: "Newsletter", hint: "You keep a mailing list" },
	{ id: "orders", label: "Orders and payments", hint: "You sell something through the site" },
	{ id: "comments", label: "Public comments or uploads", hint: "Visitors can publish something others see" },
	{ id: "analytics", label: "Analytics", hint: "Google Analytics, Plausible, Clarity and similar" },
	{ id: "ads", label: "Ads", hint: "AdSense or another ad network" },
	{ id: "embeds", label: "Embedded content", hint: "YouTube videos, maps, social posts" },
];

interface PracticeText {
	title: string;
	body: string;
	basis: string;
	purpose: string;
}

function describe(input: PrivacyInput): PracticeText[] {
	const analytics = orGap(input.analyticsName, "analytics service");
	const ads = orGap(input.adsName, "ad network");
	const payment = orGap(input.paymentName, "payment company");
	const embeds = joinWords(input.embedNames.split(/[,;\n]+/).map(bare).filter(Boolean)) || "[embedded services]";
	const isGoogleAds = /google|adsense|admob/i.test(input.adsName);
	const isGoogleAnalytics = /google/i.test(input.analyticsName);
	const all: Record<Practice, PracticeText> = {
		logs: {
			title: "When you visit",
			body: "Our web host records each request to the site: IP address, browser type, the page requested, the time and the page that linked to it. These logs are used to keep the site running and to spot abuse.",
			purpose: "server logs",
			basis: "our legitimate interest in keeping the site working and secure",
		},
		contact: {
			title: "When you write to us",
			body: "We receive your email address, your name if you give it, and whatever you put in the message. We use it to answer you.",
			purpose: "messages you send",
			basis: "our legitimate interest in answering you, or steps you asked us to take before a contract",
		},
		accounts: {
			title: "When you create an account",
			body: "We store your email address, your login details and the information you add to your profile. We need them to run the account. You can ask us to close it at any time.",
			purpose: "accounts",
			basis: "the contract between us when you open an account",
		},
		newsletter: {
			title: "When you join the newsletter",
			body: "We keep your email address and the date you joined, and use them only to send the newsletter. Every issue has an unsubscribe link.",
			purpose: "the newsletter",
			basis: "your consent",
		},
		orders: {
			title: "When you buy something",
			body: `We keep your name, contact and delivery details, and what you ordered, so that we can deliver it, handle returns and keep the accounts the law requires. Payment is taken by ${payment}. Your full card number goes to them and is not stored by us.`,
			purpose: "orders",
			basis: "the contract of sale, and our legal duty to keep accounts",
		},
		comments: {
			title: "When you post publicly",
			body: "Anything you publish on the site, with the name you post under, can be read and copied by anyone. We also keep the IP address of the post to deal with spam and abuse.",
			purpose: "public posts",
			basis: "our legitimate interest in running the discussion and preventing abuse",
		},
		analytics: {
			title: "Statistics",
			body: `We use ${analytics} to count visits and see which pages are used. It receives your IP address, device type, approximate location and the pages you open.${
				isGoogleAnalytics ? " It sets cookies to tell visits apart. Google explains how it uses this data at policies.google.com/technologies/partner-sites, and offers an opt-out add-on at tools.google.com/dlpage/gaoptout." : ""
			}`,
			purpose: "statistics",
			basis: "your consent, where the service sets cookies that are not strictly necessary",
		},
		ads: {
			title: "Advertising",
			body: isGoogleAds
				? "Third-party vendors, including Google, use cookies to show ads based on your earlier visits to this site or other sites. Google's advertising cookies let it and its partners do this. You can turn off personalised ads in Google's Ads Settings (adssettings.google.com)."
				: `Ads on this site are supplied by ${ads}. It may set cookies or read an advertising identifier to choose ads and measure them. Its own privacy policy says how to opt out.`,
			purpose: "advertising",
			basis: "your consent",
		},
		embeds: {
			title: "Content from other sites",
			body: `Some pages include content from ${embeds}. When it loads, that service receives your IP address and may set its own cookies, just as if you had visited it directly.`,
			purpose: "embedded content",
			basis: "your consent, where the embed sets cookies",
		},
	};
	return PRACTICES.filter((practice) => input.practices[practice.id]).map((practice) => all[practice.id]);
}

export function buildPrivacyPolicy(input: PrivacyInput): string {
	const site = orGap(input.site, "site name");
	const owner = orGap(input.owner, "your name or company");
	const email = clean(input.email) || "[contact email]";
	const url = clean(input.url);
	const address = clean(input.address);
	const used = describe(input);
	const providers = [
		input.practices.analytics ? orGap(input.analyticsName, "analytics service") : "",
		input.practices.ads ? orGap(input.adsName, "ad network") : "",
		input.practices.orders ? orGap(input.paymentName, "payment company") : "",
		...input.otherProviders.split(/[,;\n]+/).map(bare),
	].filter(Boolean);
	const setsCookies = input.practices.analytics || input.practices.ads || input.practices.embeds || input.practices.accounts || input.practices.orders;
	const needsConsent = input.gdpr && (input.practices.analytics || input.practices.ads || input.practices.embeds);
	const retention = bare(input.retention);

	const sections: [string, string][] = [
		[
			"Who we are",
			`${site}${url ? ` (${url})` : ""} is run by ${owner}${address ? `, ${address}` : ""}. For anything about your personal data, write to ${email}.`,
		],
		["What we collect and why", used.length > 0 ? used.map((item) => `${item.title}. ${item.body}`).join("\n\n") : "We do not collect personal data through this site."],
	];
	if (setsCookies) {
		const own = input.practices.accounts || input.practices.orders ? "We set cookies that the site needs, for example to keep you signed in or to remember your basket. " : "";
		const third = input.practices.analytics || input.practices.ads || input.practices.embeds ? "The services named above may set their own. " : "";
		sections.push([
			"Cookies",
			`${own}${third}You can delete or block cookies in your browser settings.${needsConsent ? " We ask before setting any cookie that is not strictly necessary, and you can change your answer at any time through the cookie settings link on the site." : ""}`,
		]);
	}
	if (used.length > 0) {
		sections.push([
			"Who else sees it",
			`${providers.length > 0 ? `Personal data goes to ${joinWords(["our web host", ...new Set(providers)])}, for the purposes described above` : "Personal data is stored on the servers of our web host"}. We also hand over data when a law or court order requires it.`,
		]);
		sections.push([
			"How long we keep it",
			retention ? `${retention.charAt(0).toUpperCase()}${retention.slice(1)}.` : "[how long you keep each kind of data]",
		]);
	}
	if (input.gdpr && used.length > 0) {
		sections.push([
			"If you are in the EU, the EEA or the UK",
			[
				`Our legal grounds under the GDPR are: ${used.map((item) => `${item.basis} (${item.purpose})`).join("; ")}.`,
				"You can ask for a copy of your data, have it corrected or erased, restrict or object to its use, or receive it in a portable form. Where we rely on consent you can withdraw it at any time; what we did before that stays lawful.",
				"Some of the companies named above may store data outside your country. They do so in [countries], under [safeguard, such as standard contractual clauses].",
				"You can complain to the data protection authority where you live. In the UK that is the ICO (ico.org.uk).",
			].join("\n\n"),
		]);
	}
	if (input.california && used.length > 0) {
		sections.push([
			"If you live in California",
			`You can ask what personal information we hold about you, where it came from and who received it. You can ask us to correct or delete it, and to limit the use of sensitive information. We will not treat you differently for asking. ${
				input.practices.ads && input.sharesForAds
					? "Our advertising partners receive information that California law treats as sold or shared. You can opt out through the \"Do Not Sell or Share My Personal Information\" link on this site, and we honour Global Privacy Control signals from your browser."
					: "We do not sell your personal information or share it for cross-context behavioural advertising."
			}`,
		]);
	}
	if (input.india && used.length > 0) {
		sections.push([
			"If you are in India",
			`Under the Digital Personal Data Protection Act, 2023 you can ask for a summary of the personal data we process and who has received it, have it corrected, completed, updated or erased, and name someone to act for you if you die or cannot act yourself. You can withdraw consent at any time by writing to ${email}. Send complaints to the same address first; if our answer does not settle it, you can go to the Data Protection Board of India.`,
		]);
	}
	sections.push([
		"Children",
		input.children === "yes"
			? "Parts of this site are meant for children. [how you get a parent's verified consent first]"
			: "This site is not aimed at children, and we do not knowingly collect their data. If you think a child has sent us personal data, write to us and we will delete it.",
	]);
	sections.push(["Changes", "If what we do with personal data changes, we will update this page and the date at the top."]);

	return paragraphs(
		`Privacy policy for ${site}`,
		`Last updated: ${longDate(input.date, input.dateStyle) || "[date]"}`,
		...sections.map(([title, body], index) => `${index + 1}. ${title}\n${body}`),
	);
}

/** What the owner must still do or check; shown beside the draft, never inside it. */
export function privacyTodo(input: PrivacyInput): string[] {
	const out: string[] = [];
	const thirdPartyCookies = input.practices.analytics || input.practices.ads || input.practices.embeds;
	if (input.gdpr && thirdPartyCookies) {
		out.push("The draft says you ask before setting optional cookies. That is only true if a consent banner blocks analytics, ads and embeds until the visitor agrees.");
	}
	if (input.california && input.practices.ads && !input.sharesForAds) {
		out.push("You run ads but say nothing is sold or shared. If the ads are personalised, California law usually counts that as sharing. Check with the network and tick the box if so.");
	}
	if (input.california && input.practices.ads && input.sharesForAds) out.push("Add a working \"Do Not Sell or Share My Personal Information\" link; the draft promises one.");
	if (input.india) out.push("India's rules on notices, consent and user requests take effect in May 2027. A policy page does not replace the separate consent notice the Act asks for, and withdrawing consent must be as easy as giving it.");
	if (input.children === "yes") out.push("Sites for children have extra rules (COPPA in the US, verified parental consent in India). Get advice before you publish.");
	if (!Object.values(input.practices).some(Boolean)) out.push("Nothing is ticked, so the draft says you collect no personal data. That is rarely true: most hosts log IP addresses.");
	return out;
}

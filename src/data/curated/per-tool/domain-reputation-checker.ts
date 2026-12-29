import type { ManualToolContent } from "../../tool-manual-content";

// Written from DomainReputationChecker.tsx and the /v1/net/domain endpoint. Registration data: RDAP (RFC 9083). Malware filter: developers.cloudflare.com/1.1.1.1/setup/
export const content: ManualToolContent = {
	whatItIs: `Enter a domain to find out how old it is, who registered it for the owner, and whether Cloudflare lists it as malware or phishing. These are facts from public sources. You get no trust score, because a made-up number would hide what is known and what is not.

## Why age is the first thing to look at

A shop that claims "serving customers since 2009" on a domain registered three weeks ago is lying about something. Domains for scams are usually bought shortly before use and thrown away after the first complaints. The page therefore marks every domain younger than 90 days.

The reverse does not hold. Old names are sold, and good sites are hacked. Age can raise suspicion, but it cannot clear anybody.

## Reading a result

For example.com the page showed, on 30 December 2026: registered on 14 August 1995, 31 years old, paid until 13 August 2027, not on Cloudflare's list. Its mail line says "States that it takes no mail", which is right for a domain that exists only for documentation.

- Registrar: the company through which the name was bought. This is where a complaint about abuse goes.
- Name servers and addresses: often those of a big platform. They tell you where the site is hosted, not who runs it.
- SPF and DMARC: signs that somebody looked after the domain's mail. "Not seen by our server" can also mean that the answer was too long or too slow, so check it separately before you draw a conclusion.

## What "not listed" is worth

Your browser asks Cloudflare's DNS service for blocking malware. It knows a large number of bad names, but it is one list among many. A fresh phishing page is missing at first, and a shop that takes money and sends nothing may never appear, because it spreads no malware. For a shop, look for a full postal address, a phone number that somebody answers, and reviews on other websites.

## Gaps you may run into

Registration dates come from RDAP, the successor of WHOIS. Every .com and most other international endings answer. Some country registries do not take part: there was no date for bbc.co.uk or example.de when we tried, while google.co.in and iitb.ac.in had one. The page then says that the date is unknown and does not guess.

Names of owners are almost never public any more. Since the GDPR came into force, registrars hide them for private persons and often for companies too.

If the domain is your own and appears on the list, look for a hacked page or a forgotten subdomain first. Clean it up, and then ask Cloudflare for a review through its feedback form for domain categories.`,
	features: [
		"Registration date, age and end date from the registry",
		"Registrar, name servers and IP addresses",
		"Live question to Cloudflare's malware and phishing filter",
		"Marks domains younger than 90 days and those about to expire",
		"Recognises free hosting, where the domain's age means nothing",
		"Says plainly when a registry gives no data",
	],
	howToUse: {
		name: "How to check a domain's age and reputation",
		steps: [
			{ name: "Enter the name", text: "Type it under Domain name, or paste the address of a page." },
			{ name: "Check Domain", text: "Press the button. Registration data can take up to half a minute." },
			{ name: "Read the notes", text: "The upper box holds what deserves attention, such as New or Listed." },
			{ name: "Compare the story", text: "Hold Registered on against what the website says about its history." },
		],
	},
	faqs: [
		{ question: "How can I find out how old a domain is?", answer: "Enter it here and read Registered on. The date is the start of the current registration, so a name that was dropped and bought again looks young." },
		{ question: "Can I see who owns a domain?", answer: "Rarely. Registrars hide personal data, but the registrar itself is shown and can pass on a complaint." },
		{ question: "Is this website a scam?", answer: "No lookup can answer that with certainty. A very new domain, prices far below everybody else's and payment only by transfer are together a strong reason to leave." },
		{ question: "Does this check email blacklists?", answer: "No. Lists such as Spamhaus judge sending servers and limit automatic queries, so use their own lookup page." },
		{ question: "Why is there no date for my domain?", answer: "The registry of that ending does not publish it through RDAP. Its own website usually offers a lookup." },
		{ question: "What happens if a domain expires?", answer: "Website and mail stop working. For most endings the owner has some weeks to renew, often for an extra fee, before anybody can register it." },
	],
	seoDescription: "Find a domain's registration date, age, registrar and expiry, and ask Cloudflare's malware list about it. Shows facts and gaps, not a trust score.",
};

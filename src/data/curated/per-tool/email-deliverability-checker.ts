import type { ManualToolContent } from "../../tool-manual-content";

// Written from EmailDeliverabilityChecker.tsx and src/lib/privacy/email-auth.ts. SPF: RFC 7208. DKIM: RFC 6376. DMARC: RFC 9989.
// Gmail's rules for senders: support.google.com/mail/answer/81126
export const content: ManualToolContent = {
	whatItIs: `Enter your domain to check the three DNS records that decide whether other mail servers believe your email: SPF, DKIM and DMARC. Each one is shown as published, with a plain verdict and what to change.

## What the three do

SPF is a list of the servers that may send for your domain. DKIM is a signature on every message, and its public key sits in DNS. DMARC ties both to the address the reader sees, and says what should happen to mail that fails.

Google asks every sender to Gmail accounts for SPF or DKIM. Whoever sends more than 5,000 messages a day needs all three. Without them, mail is refused or lands in spam, however good the text is.

## Mistakes this check finds

- Two SPF records. Only one is allowed, and with two, receivers ignore both. This happens when a newsletter service says "add this record" and nobody merges it with the old one.
- More than 10 lookups. Every include: in SPF costs one, and the includes inside it count as well. The page follows the chain and gives the total.
- An include that points nowhere, often left over from a service you cancelled.
- "+all" at the end, which allows the whole world to send as you.
- A DKIM key that was withdrawn, or one shorter than 1024 bits.
- DMARC at p=none for years. It collects reports and stops nothing.

## Two domains as examples

gmail.com, on 30 December 2026: SPF is fine. DMARC is published with p=none for the domain itself and quarantine for its subdomains, so the page marks it Check. No DKIM key was found under the usual names. That does not mean that Gmail does not sign.

example.com: SPF is "v=spf1 -all", which says that no server may send. Its DKIM entries exist but are empty, so nothing signed can pass. DMARC rejects everything. For a domain that never sends mail this is exactly right, and a good pattern for names you own but do not use.

## Why DKIM needs your help

DNS cannot list the keys of a domain. You have to know the selector, a name chosen by the mail service. The page tries 17 common ones, such as google, selector1 and k1. If yours is different, open a mail you sent, look for the line DKIM-Signature, and copy the value after s= into the second field.

## The order for setting it up

- Write down everything that sends in your name: mailbox, shop, invoices, newsletter, contact form.
- Turn on DKIM in each of these services.
- Merge their SPF parts into one record.
- Publish DMARC with p=none and a rua address, and read the reports for some weeks.
- When all your own mail passes, move to quarantine and later to reject.

These records prove who you are. They do not make people want your mail. A new domain, a bought list or many complaints will send even perfectly signed messages to the spam folder.`,
	features: [
		"Reads SPF, DKIM and DMARC live from public DNS",
		"Counts SPF lookups through all nested includes",
		"Tries 17 common DKIM selectors, or the one you enter",
		"Shows the length of RSA keys",
		"Finds the DMARC record of the parent domain for subdomains",
		"Explains each fault and what to publish instead",
	],
	howToUse: {
		name: "How to check SPF, DKIM and DMARC",
		steps: [
			{ name: "Enter the domain", text: "Use the part after the @ of your From address under Domain name." },
			{ name: "Add the selector", text: "If you know it, fill in DKIM selector, if you know it. Otherwise leave the field empty." },
			{ name: "Check Deliverability", text: "Press the button. The answers come directly from Google's DNS service." },
			{ name: "Fix and repeat", text: "Change the record at your DNS provider, wait until its TTL is over, and check again." },
		],
	},
	faqs: [
		{ question: "Why do my emails go to spam?", answer: "If one of the three records is missing or broken, start there. If all are good, the cause is more likely the reputation of the sender or complaints from readers." },
		{ question: "What does p=none mean in DMARC?", answer: "It tells receivers to deliver failing mail anyway and only send you reports. It is a starting point, not protection." },
		{ question: "Should SPF end in ~all or -all?", answer: "Both work together with DMARC. A softer ~all avoids losing forwarded mail, while -all suits a domain that sends nothing." },
		{ question: "Can a domain have several DKIM keys?", answer: "Yes. Each service uses its own selector, so a dozen keys side by side are no problem. For SPF there can be only one record." },
		{ question: "How long until a change is visible?", answer: "As long as the old record's TTL, often between 5 minutes and a day. A brand-new record is usually visible within minutes." },
		{ question: "Does this send a test email?", answer: "No. It reads the public records only. To see the verdict on a real message, send one to yourself and analyse its header." },
	],
	seoDescription: "Check a domain's SPF, DKIM and DMARC records live, count SPF lookups and see what to fix. Tries 17 common DKIM selectors. Does not predict inbox placement.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Written from EmailValidator.tsx and src/lib/privacy/email-address.ts. Address syntax and fallback to A records: RFC 5321. Null MX: RFC 7505.
export const content: ManualToolContent = {
	whatItIs: `This checker tells you whether an email address is written correctly and whether its domain takes mail at all. Paste one address or a list of up to 50. It cannot tell you whether the mailbox exists: only the mail server of that domain knows.

## The two steps

First the spelling is tested in your browser against the rules of the mail standard. Two dots in a row, a space, a missing ending or a part before the @ of more than 64 characters makes an address invalid.

Then the page asks Google's public DNS service which mail servers the domain has. Only the domain is sent. For priya@example.com, Google sees "example.com" and your IP address, not "priya".

## What the labels mean

- Plausible: correct spelling, and the domain names a mail server.
- Typo?: the domain takes mail, but its name is one letter away from a large provider.
- Unclear: the domain exists without a mail server, or the lookup failed.
- Bounces: the domain does not exist, or it states that it takes no mail.
- Not valid: the address breaks the syntax rules.

## Five addresses, five results

Press Try examples to see all of this at once. When we ran it on 30 December 2026, one of the five was plausible:

- hello@gmail.com is plausible. Gmail answered with 5 mail servers. A note adds that "hello" is a shared address and not one person.
- priya@gmial.com is unclear, with the question "Did you mean priya@gmail.com?" The misspelt domain is registered but names no mail server.
- someone@example.com bounces. The domain has an MX record that consists of a single dot, and this is the official way to say "no mail here". Checkers that only look for the presence of an MX record call it valid.
- john..smith@outlook.com is not valid because of the two dots.
- team@no-such-domain-7k2q.com bounces, since the domain does not exist.

## Why no page can promise more

Some services claim to test the mailbox itself. They connect to the mail server and begin a delivery without finishing it. Large providers answer such probes with yes for every name, or block the caller, so the result is often wrong. A web page cannot open that kind of connection anyway.

If you need certainty, send a message with a link to click. That proves two things at once: the address works, and its owner wants your mail. For a newsletter in the EU, that click is also your record of consent.

The list of throwaway providers behind the "disposable" note is short on purpose. New ones appear every week, so a missing note proves nothing.`,
	features: [
		"Checks up to 50 addresses in one go",
		"Reads the domain's mail servers live from DNS",
		"Recognises null MX, the record for domains that refuse mail",
		"Suggests the right spelling for near misses such as gmial.com",
		"Notes shared addresses such as info@ and known throwaway services",
		"Copies the plausible addresses as a list",
	],
	howToUse: {
		name: "How to check an email address",
		steps: [
			{ name: "Paste", text: "Enter the addresses under One or more addresses, one per line or with commas." },
			{ name: "Validate", text: "Press Validate. Repeated domains are looked up only once." },
			{ name: "Read the reason", text: "Each address has a label and a sentence that says what was found." },
			{ name: "Take the good ones", text: "With a list, Copy plausible puts the usable addresses on your clipboard." },
		],
	},
	faqs: [
		{ question: "Can I check if an email address really exists?", answer: "Not from outside. The label Plausible means that mail to this domain can be delivered, while the mailbox name stays unknown." },
		{ question: "Is an email sent to the address?", answer: "No. The check reads public DNS records and never contacts the person or the mail server." },
		{ question: "Why is an address with a plus sign valid?", answer: "The standard allows it, and Gmail and others deliver name+shop@gmail.com to name@gmail.com. Forms that refuse it are wrong." },
		{ question: "Are capital letters allowed?", answer: "Yes. The domain ignores them completely, and nearly every provider ignores them before the @ as well." },
		{ question: "What is a disposable address?", answer: "A mailbox that deletes itself after minutes or days, used to get past a sign-up form. The page knows only a few of the common services." },
		{ question: "Can I clean a list of thousands?", answer: "This page stops at 50 per run. For large lists, a confirmation mail and removing hard bounces works better than any lookup." },
	],
	seoDescription: "Check up to 50 email addresses for spelling and for a mail server that takes mail. Shows typos such as gmial.com. Cannot see whether a mailbox exists.",
};

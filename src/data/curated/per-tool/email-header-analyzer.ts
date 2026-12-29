import type { ManualToolContent } from "../../tool-manual-content";

// Written from EmailHeaderAnalyzer.tsx and src/lib/privacy/email-headers.ts. Authentication-Results: RFC 8601. DMARC: RFC 9989.
export const content: ManualToolContent = {
	whatItIs: `Paste the header of an email to see whether its sender is genuine and which way it travelled. The page reads the SPF, DKIM and DMARC results that your mail provider noted on arrival, puts the servers in order and works out the delay between them.

## Getting the header

The header is the technical part above every message, normally hidden.

- Gmail on a computer: open the mail, the three dots, Show original, then copy.
- Outlook on the web: three dots, View, View message source.
- Apple Mail: View, Message, All Headers.
- Phone apps rarely show it. Open the mailbox in a browser.

A screenshot or a forwarded copy is no use, because forwarding creates a new message with a new header.

## The example: a bank that is not one

Load example shows a mail from "Example Bank" <service@example.com>. At first sight there are two green results: SPF passes and DKIM passes. Both are for mailer.example.net, though, and not for example.com. Anybody can pass these tests for a domain of their own.

DMARC is the test that counts here, since it asks whether SPF or DKIM passed for the domain that the reader sees. It failed. The page says that nothing proves example.com sent this, and it adds that replies would go to mailer.example.net.

The route has 3 servers and took 2 minutes 37 seconds, nearly all of it between the first and the second.

## How the route is read

Every server that handles a mail writes a Received line on top of the ones before. The page turns the list around, so that number 1 is the oldest. Everything your own provider wrote is reliable. Lines from before that point come from the sender's side and can be invented. If you want to report spam, take the IP address that your provider's first server noted, and look up the network it belongs to.

Delays of a few seconds are normal. Several minutes at one point can be greylisting, where a server deliberately asks an unknown sender to come back later. A negative delay means that a clock is wrong or a line is made up.

## What the results do not say

A DMARC pass confirms the domain, nothing else. The mail may come from examp1e.com with a digit in it, or from a real account that was taken over. It also tells you nothing about the content.

A fail has harmless causes too. Mailing lists and automatic forwarding change messages or send them from another server, and then SPF and often DKIM no longer match.

If there is no Authentication-Results line at all, you probably copied a sent message. Take it from the inbox of the person who received it.

You will not learn where the sender sits. Gmail and other large services remove the IP address of the person's own device, so the first address belongs to a data centre.`,
	features: [
		"SPF, DKIM and DMARC results with the domain each one refers to",
		"Warns when no check passed for the domain in the From line",
		"Servers in travel order with the delay at each step",
		"Spots a Reply-To at another domain and an address hidden in the sender's name",
		"Decodes subject and names in other alphabets",
		"Reads folded lines and whole messages, in your browser only",
	],
	howToUse: {
		name: "How to read an email header",
		steps: [
			{ name: "Copy the source", text: "Open the original message as described above and copy everything." },
			{ name: "Paste it", text: "Put it into Email header. The analysis appears at once." },
			{ name: "Start with Who sent it", text: "Read the warnings first, then compare the domain in each result with the From line." },
			{ name: "Follow the way", text: "Under Way of the mail, look for a long delay or an unknown server near the end." },
		],
	},
	faqs: [
		{ question: "How can I tell if an email is spoofed?", answer: "Look for a DMARC failure, or for SPF and DKIM passes that belong to a different domain than the From address. Either means that the visible sender is not confirmed." },
		{ question: "Can I find the sender's location?", answer: "In most cases no. The addresses belong to mail servers, and large providers leave out the sender's own." },
		{ question: "Why does DKIM pass for a phishing mail?", answer: "Because the criminals signed it with their own domain. The signature is real and only proves which domain made it." },
		{ question: "What is a Received line?", answer: "A stamp that each server adds with its name, the server before it and the time. Read from bottom to top, the stamps show the route." },
		{ question: "Is it safe to paste a header here?", answer: "It is processed on your own device. If you share the result with others, remember that a header holds your address and server names." },
		{ question: "Why was my email delayed?", answer: "Find the step with the largest time. If it lies on the recipient's side, only that provider can explain it." },
	],
	seoDescription: "Paste an email header to see SPF, DKIM and DMARC results, whether they match the From domain, and the delay at each server. Shows no location of the sender.",
};

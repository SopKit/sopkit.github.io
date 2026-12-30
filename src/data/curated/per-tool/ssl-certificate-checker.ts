import type { ManualToolContent } from "../../tool-manual-content";

// Written from SslCertificateChecker.tsx and src/lib/privacy/tls-report.ts. Shorter lifetimes: CA/Browser Forum ballot SC-081v3, cabforum.org
export const content: ManualToolContent = {
	whatItIs: `Type a domain to see until when its SSL certificate is valid, who issued it, and whether browsers will trust it. If something is wrong, the page says what and what to do about it.

The word SSL has stuck, although every current connection uses its successor TLS. The certificate is the same thing under both names.

## What a healthy site looks like

example.com, checked on 30 December 2026: trusted, issued by SSL Corporation, valid from 24 November 2026 to 22 February 2027. That is a lifetime of 90 days with 55 left. The connection used TLS 1.3, and the certificate covers example.com and *.example.com.

## What the common errors mean

You can try them on badssl.com, a site with faults made for testing.

- Expired. expired.badssl.com still serves a certificate that ended in April 2015, and visitors get a full-page warning.
- Wrong name. The certificate belongs to other names. A frequent case is a certificate for example.com that leaves out www.example.com, or a wildcard on the wrong level: *.example.com covers shop.example.com, but neither example.com itself nor a.shop.example.com.
- Self-signed. Nobody but the server vouches for it.
- Incomplete chain. The server forgot to send the intermediate certificate. This one is easy to miss, since desktop browsers can often repair it while apps, scripts and some phones fail. Install the file that your provider calls "full chain".

## Certificates run out faster now

Public certificates issued since 15 March 2026 may last 200 days at most. From 15 March 2027 the limit is 100 days, and from 15 March 2029 it is 47. Renewing by hand every spring no longer works. If the page shows fewer than 15 days for your own site, do not only renew: find out why the automatic renewal did not run. Typical reasons are a changed DNS record, a closed port 80, or a server that renewed the file but was never reloaded.

## What the check covers

Our server opens a TLS connection to port 443 and reads what it is given. It checks one name at a time, from one place. A site behind a delivery network can present different certificates in different regions, and "example.com" and "www.example.com" can be two separate machines. Check both.

It does not test which old protocols the server would still accept, and it does not search for known weaknesses. For a full audit of the server configuration, use a dedicated scanner such as Qualys SSL Labs.

A valid certificate says that you are connected to the domain you see. It does not say that the people behind the domain are honest.`,
	features: [
		"Days left, start and end date, and total lifetime",
		"Explains expired, self-signed, wrong-name and incomplete-chain errors",
		"Shows which entry on the certificate covers your domain",
		"Lists up to 20 names from the certificate",
		"Protocol and cipher of the actual connection",
		"Says so when a site offers only TLS 1.1 or older",
	],
	howToUse: {
		name: "How to check an SSL certificate",
		steps: [
			{ name: "Enter the domain", text: "Write it under Domain name. From a pasted address, only the host is used." },
			{ name: "Check SSL", text: "Press the button and wait a few seconds for the connection." },
			{ name: "Look at the first line", text: "It says Trusted, or names the fault." },
			{ name: "Repeat for www", text: "Run the same check with www. in front, because it may be set up differently." },
		],
	},
	faqs: [
		{ question: "How do I see when my SSL certificate expires?", answer: "Enter your domain here and read the line with the days left. In a browser, the same date is behind the icon next to the address." },
		{ question: "Why does my browser accept a site that fails here?", answer: "Most likely the intermediate certificate is missing. Your browser had it stored from another site, and our server did not." },
		{ question: "Is a free certificate worse than a paid one?", answer: "The encryption is the same. Paid ones may add a check of the company, support or a warranty." },
		{ question: "Does a wildcard certificate cover everything?", answer: "It covers one level below the domain. For deeper names and for the bare domain, extra entries are needed." },
		{ question: "Can I check a server inside my network?", answer: "No. Our server can reach only public addresses, and private ones are refused." },
		{ question: "How early should I renew?", answer: "Automatic tools usually start about a third of the lifetime before the end. With a 90-day certificate, that is 30 days." },
	],
	seoDescription: "See when an SSL certificate expires, who issued it and which names it covers. Explains expired, wrong-name and incomplete-chain errors, one name at a time.",
};

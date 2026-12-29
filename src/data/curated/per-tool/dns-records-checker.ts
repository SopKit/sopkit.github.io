import type { ManualToolContent } from "../../tool-manual-content";

// Written from DnsLookupTool.tsx and src/lib/network/dns.ts. Google's use of client network data: developers.google.com/speed/public-dns/docs/doh/json
export const content: ManualToolContent = {
	whatItIs: `Enter a domain name and press Look up to see its IP addresses: the A records (IPv4) and AAAA records (IPv6). Choose All common records to check mail, text, name server and certificate records as well.

A browser cannot talk to DNS servers by itself. The page therefore asks a public resolver over HTTPS, either Google Public DNS (dns.google) or Cloudflare 1.1.1.1 (cloudflare-dns.com). You choose which. That service sees the name you look up and your IP address.

## The record types

- A and AAAA: the addresses of the server.
- CNAME: this name is an alias of another name. The page shows each step on the way to the address.
- MX: the servers that take email for the domain. The lowest number is tried first.
- TXT: notes for machines, such as SPF rules against forged mail and proof of ownership for Google or Microsoft.
- NS: the name servers that hold the zone.
- SOA: the main name server, contact address and serial number of the zone.
- CAA: which companies may issue certificates for the domain.

## When nothing comes back

"No record" can mean three different things, and the page tells them apart:

- The name exists but has no record of that type. Many sites have no AAAA record, because they do not offer IPv6.
- The name does not exist, which DNS calls NXDOMAIN. Look for a typing mistake first.
- The name servers gave no usable answer, called SERVFAIL. Broken DNSSEC signatures are a common cause. You can see this with dnssec-failed.org, a domain that is broken on purpose for tests.

A record can also say no. The only MX entry of example.com is "0 .", and that means the domain accepts no email.

## I changed a record and still see the old one

Resolvers keep an answer for as long as its TTL says, counted in seconds. With a TTL of 3600, some visitors may get the old address for up to an hour after a change. Compare Google and Cloudflare here: when both show the new value, most people will soon see it too. If you plan to move a site, lower the TTL to 300 a day before.

Large sites give different addresses in different places, so your result may not match a colleague's. The address may also belong to a delivery network such as Cloudflare or Akamai and not to the site's own server.`,
	features: [
		"IPv4 and IPv6 addresses of a domain in one lookup",
		"A, AAAA, MX, TXT, CNAME, NS, SOA and CAA records",
		"Choice of Google Public DNS or Cloudflare 1.1.1.1",
		"Separate messages for missing names, missing records and failing servers",
		"TTL in plain words next to every record",
		"Accepts pasted web addresses and copies all records as text",
	],
	howToUse: {
		name: "How to check DNS records",
		steps: [
			{ name: "Enter the name", text: "Type or paste it under Domain name. A full web address works, and the path is ignored." },
			{ name: "Choose the records", text: "Leave Records on IP addresses, or pick All common records or a single type." },
			{ name: "Look up", text: "Press Look up and read each type under Records." },
			{ name: "Compare resolvers", text: "Switch Resolver and look up again if a recent change does not show." },
		],
	},
	faqs: [
		{ question: "How do I find the IP address of a website?", answer: "Enter its domain name and press Look up. The A record is its IPv4 address and the AAAA record its IPv6 address, and there can be several of each." },
		{ question: "Why does example.com differ from www.example.com?", answer: "They are two names with their own records. Often one is an alias of the other, but nothing forces the owner to set up both." },
		{ question: "Can I find all subdomains of a domain?", answer: "No. DNS answers questions about one name at a time and does not hand out the full list. Look up each subdomain you know." },
		{ question: "Which record do I check when email does not arrive?", answer: "Start with MX, which must name a mail server. Then check TXT for one line that begins with v=spf1." },
		{ question: "Can I go from an IP address to a name?", answer: "Not here, because this tool only goes from names to records. The IP address lookup shows which network owns an address." },
		{ question: "Does this show who owns the domain?", answer: "No. Ownership is kept by the registrar and shown by a WHOIS or RDAP service. DNS holds only the technical records." },
	],
	seoDescription: "Find the IP addresses of any domain, plus MX, TXT, CNAME, NS, SOA and CAA records. Asks Google or Cloudflare and explains NXDOMAIN and SERVFAIL.",
};

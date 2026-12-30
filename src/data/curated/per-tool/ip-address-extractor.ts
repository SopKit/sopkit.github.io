import type { ManualToolContent } from "../../tool-manual-content";

// Written from EntityExtractorTool.tsx (ip) and findIps in src/lib/text/extract.ts. Results were read from the running page.
// Sources: RFC 1918, RFC 5737, RFC 6598, RFC 3849, RFC 5952
export const content: ManualToolContent = {
	whatItIs: `Paste a server log, the header of an e-mail or the output of a network command and get every IPv4 and IPv6 address in it, each with its kind: public, private, loopback and so on. Addresses that occur more than once are counted.

## A log, sorted out

The text on the page when you open it contains an access log line, a DNS answer and two proxies. The list says:

- 192.168.1.22, private
- 8.8.8.8, public, written as 8.8.8.8:53 in the text
- 2606:4700:4700::1111, public, taken out of [2606:4700:4700::1111]:443
- fe80::1, link-local, without the %eth0 behind it
- 10.0.0.10 and 10.0.0.2, private

With Order set to A to Z, 8.8.8.8 comes first and 10.0.0.2 stands before 10.0.0.10, because addresses are sorted by their numbers and not letter by letter.

## Only real addresses

999.1.1.1 and 256.0.0.1 are not listed, because no part of an IPv4 address can be above 255. The time 10:15:32, the hardware address 00:1b:44:11:3a:b7 and a version such as 1.2.3.4.5 are skipped as well. Parts with extra zeros, as in 192.168.001.001, are also left out: some programs read 010 as 10 and others as 8, so the address has no certain meaning.

One mix-up cannot be avoided. A version number with exactly four parts, such as 1.2.3.4, is an address by its looks. A letter in front, v1.2.3.4, prevents it.

## What the kinds mean

- private: 10.x, 172.16 to 172.31 and 192.168.x, used at home and in offices and not reachable from outside
- carrier NAT: 100.64 to 100.127, used by providers that share one public address among customers
- link-local: 169.254.x and fe80::, given by the device to itself when no server answered
- documentation: ranges such as 203.0.113.x and 2001:db8::, meant for examples in manuals

Public addresses only leaves out everything a stranger on the internet could not have. For a list of visitors or attackers that is normally the right view.

## IPv6 has many spellings

2001:0DB8:0000:0000:0000:0000:0000:0001 and 2001:db8::1 are one address. Both are shown in the short form that RFC 5952 recommends and counted together, so a search for one finds the other.

A network such as 10.0.0.0/8 is listed by its address without the /8. From a range, 10.0.0.1-10.0.0.9, you get the two ends and not the addresses in between.`,
	features: [
		"IPv4 and IPv6 in one pass, or only one of them",
		"Kind of each address, such as public, private or documentation",
		"Drops ports, brackets and zone names",
		"Rejects impossible values, times and hardware addresses",
		"Counts repeats across different IPv6 spellings",
		"Sorts by number and exports TXT or CSV",
	],
	howToUse: {
		name: "How to extract IP addresses from a log",
		steps: [
			{ name: "Load the log", text: "Paste a part of it or open the file, up to 20 MB." },
			{ name: "Limit the list", text: "Set Version, and turn on Public addresses only to hide your own network." },
			{ name: "Bring the busiest to the top", text: "Choose Most frequent first under Order." },
			{ name: "Export", text: "The .txt file is ready for a block list, the .csv file has the kind and the count." },
		],
	},
	faqs: [
		{ question: "How do I find the sender in an e-mail header?", answer: "Paste the whole header and look at the public addresses. The one in the lowest Received line is nearest to the sender, but lines below your own mail server can be forged." },
		{ question: "Can it tell me where an address is?", answer: "No, it makes no lookups. The whole search happens in your browser." },
		{ question: "How do I do this with grep?", answer: "grep -oE '([0-9]{1,3}\\.){3}[0-9]{1,3}' access.log | sort | uniq -c | sort -rn counts IPv4 addresses. It also accepts 999.1.1.1 and knows no IPv6." },
		{ question: "Are IP addresses personal data?", answer: "In the EU they often are, because a provider can link them to a customer. Shorten or remove them before you publish a log." },
	],
	seoDescription: "List every IPv4 and IPv6 address in a log or mail header, with its kind: public, private, loopback. Values such as 999.1.1.1 are refused, repeats counted.",
};

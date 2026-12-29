import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Enter an IPv6 address with its prefix and see the network it belongs to, the first and last address, and how many addresses there are. 2001:db8::1/64 lies in 2001:db8::/64, which has 18,446,744,073,709,551,616 addresses.

## Short and long form

An address has eight groups of four hexadecimal digits. Two rules make it shorter. Zeros at the start of a group are dropped, and one row of zero groups becomes "::". That may happen only once, or nobody could tell how many groups are missing. 2001:0db8:0000:0000:0000:0000:0000:0001 is therefore 2001:db8::1. The tool shows both forms. The short one follows RFC 5952, which also asks for small letters.

## Thinking in prefixes

IPv6 has no subnet masks like 255.255.255.0 and no broadcast address. The prefix says how many of the 128 bits belong to the network.

- /64 is one ordinary network, whether it has two devices or two thousand
- /56 is a common size for a home connection and holds 256 networks of /64
- /48 is a usual size for a company site and holds 65,536 of them
- /128 is a single address

A network smaller than /64 breaks the automatic addressing of devices (SLAAC), so people do not save space here as they do in IPv4.

## Kinds of address

The result names the kind. fe80::/10 works only within one network. fc00::/7 is for private use, like 192.168 in IPv4. 2000::/3 is the public internet. ff00::/8 is multicast. 2001:db8::/32 is reserved for examples like this one and never appears on the internet.

The reverse DNS name at the end is the one you need for a PTR record.`,
	features: [
		"Network, first and last address and the exact number of addresses",
		"Short form after RFC 5952 and full form",
		"Names the kind of address, such as link-local or documentation",
		"Reverse DNS name for PTR records",
		"Accepts addresses with an IPv4 part, such as ::ffff:192.0.2.1",
	],
	howToUse: {
		name: "How to calculate an IPv6 network",
		steps: [
			{ name: "Enter the address", text: "Type it with its prefix, for example 2001:db8::1/64." },
			{ name: "Run it", text: "Press Run IPv6 Calculator." },
			{ name: "Read the network", text: "Network shows the prefix that all your devices share." },
			{ name: "Compare two addresses", text: "Run the second one with the same prefix. Equal networks mean that they can talk directly." },
		],
	},
	faqs: [
		{ question: "How many addresses does a /64 have?", answer: "2 to the power of 64, about 18.4 quintillion." },
		{ question: "What is the IPv6 version of 127.0.0.1?", answer: "::1." },
		{ question: "Do I need NAT with IPv6?", answer: "No. Every device can have a public address. A firewall in the router still decides what may come in." },
		{ question: "How do I write an IPv6 address in a browser?", answer: "In square brackets: http://[2001:db8::1]:8080/." },
	],
	seoDescription: "Calculate an IPv6 subnet: network, first and last address, number of addresses, short and full form, kind of address and the reverse DNS name.",
};

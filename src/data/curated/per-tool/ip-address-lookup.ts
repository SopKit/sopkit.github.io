import type { ManualToolContent } from "../../tool-manual-content";

// Written from IPLocationFinderTool.tsx and src/lib/network/ip.ts. The 8.8.8.8 answer was read from the running tool.
export const content: ManualToolContent = {
	whatItIs: `Type an IP address to see the city, country and network it is registered to, or press Look up my IP for your own. Both IPv4, such as 8.8.8.8, and IPv6, such as 2001:4860:4860::8888, work.

The answer comes from ipapi.co, an outside location service. Nothing is sent when you open the page. Once you press a button, that service receives the address you typed, and also your own address, because your browser connects to it directly.

## An example

8.8.8.8 is the address of Google's public DNS service. The lookup places it in Mountain View, California, and names Google LLC with the network number AS15169 as the owner. The owner is right. The place is only where Google has its head office. The same address is answered from data centers in many countries, so the machine that replies to you is probably somewhere else.

## How far to trust the location

An IP address contains no position. Location services collect hints, such as registration records and measurements, and guess from them.

- The country is usually right.
- The city is often wrong, above all for mobile phones, since a provider may route a whole region through one place.
- With a VPN or proxy, you see the location of that server.
- Nobody can read a street address or a name from it. Only the provider knows which customer used an address, and gives that out through legal channels.

So use it to see which provider a visitor in your server log came from, to check that your VPN is on, or to find out why a site shows you the wrong language. Do not use it to accuse someone.

## Addresses that cannot be looked up

192.168.1.1 is the address of many home routers, so there are millions of them. The page recognizes such private addresses, along with loopback, link-local, multicast and documentation addresses, explains what they are, and does not send them anywhere.

To get from a website name to its address, use the DNS records checker first.`,
	features: [
		"Looks up any public IPv4 or IPv6 address, or your own",
		"Network owner and network number (ASN)",
		"City, region, country, postal code and time zone when known",
		"Explains private and reserved addresses without sending them",
		"Opens the approximate point on OpenStreetMap",
		"Contacts the lookup service only after you press a button",
	],
	howToUse: {
		name: "How to look up an IP address",
		steps: [
			{ name: "Enter the address", text: "Paste it into IP address (IPv4 or IPv6), without a port number." },
			{ name: "Look it up", text: "Press Look up. For your own address, leave the box empty and press Look up my IP." },
			{ name: "Read the owner first", text: "Network owner is the most reliable line. Treat the city as a hint." },
			{ name: "See it on a map", text: "Press Open the point on OpenStreetMap to view the area." },
		],
	},
	faqs: [
		{ question: "Can someone find my home from my IP address?", answer: "Not from a lookup like this one. It shows your provider and roughly the area, and the map point is often the middle of a city." },
		{ question: "Why does it show the wrong city for me?", answer: "Your provider registered the address elsewhere or moved it recently, and the location database has not caught up. You cannot fix that on this page." },
		{ question: "What is an ASN?", answer: "The number of a network on the internet, such as AS15169 for Google. Providers, large companies and cloud services each have at least one." },
		{ question: "Why does it say the free limit is reached?", answer: "ipapi.co allows a limited number of free lookups per network. On a shared connection others count too, so try again later." },
		{ question: "Is it legal to look up an IP address?", answer: "The registration data is public, so looking at it is normal in most places. Storing addresses of visitors is a different matter, since privacy laws such as the GDPR can treat them as personal data." },
	],
	seoDescription: "Look up any IPv4 or IPv6 address: network owner, ASN, country, city and time zone from ipapi.co. Private addresses are explained and never sent.",
};

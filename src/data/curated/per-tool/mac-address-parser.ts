import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Read a MAC address in any notation and see what its first byte says: whether the maker gave it or a program made it up, and whether it stands for one device or a group.

## Notations

00:1A:2B:3C:4D:5E on Linux and macOS, 00-1A-2B-3C-4D-5E on Windows, 001a.2b3c.4d5e on Cisco devices. All of them are read, also without any separator, and you get the form with colons and the one with hyphens. Addresses with 64 bits, as in Zigbee and Thread, work too.

## Two bits that matter

groupAddress is the lowest bit of the first byte. If it is set, the address is a multicast to many receivers. FF:FF:FF:FF:FF:FF is the broadcast to all. A real device never has such an address as its own.

locallyAdministered is the bit next to it. If it is set, the address was not given by a maker. You recognise it by the second character: 2, 6, A or E. Virtual machines and containers use such addresses.

So do phones. Since Android 10 and iOS 14, they use a random address for each wireless network. That is why a phone appears as a new device after a while in some routers, and why a filter by MAC address does not work well with phones.

## The prefix

The first three bytes name the maker, if the address is not a local one. This tool shows the prefix and has no list of makers. You can look it up in the public register of the IEEE.`,
	features: [
		"Reads colons, hyphens, dots and plain hex",
		"48 and 64 bits",
		"Shows local and group addresses",
		"Gives the maker prefix",
		"Converts between notations",
	],
	howToUse: {
		name: "How to read a MAC address",
		steps: [
			{ name: "Copy the address", text: "From ip link, ipconfig /all or your router." },
			{ name: "Run it", text: "Press Run MAC Address Parser." },
			{ name: "Look at the two bits", text: "locallyAdministered: true means a random or virtual address." },
			{ name: "Use the prefix", text: "Search for it in the IEEE register if you need the maker." },
		],
	},
	faqs: [
		{ question: "Where do I find my MAC address?", answer: "Windows: ipconfig /all. Linux: ip link. Android and iPhone: in the details of the wireless network." },
		{ question: "Can a website see it?", answer: "No. It is used only in the local network and does not pass the router." },
		{ question: "Can it be changed?", answer: "Yes, by software on most devices." },
		{ question: "Why has my phone a different one at home and at work?", answer: "It makes a random one for each network to protect you from tracking." },
	],
	seoDescription: "Parse a MAC address in any notation. Shows the maker prefix, whether it is a random or local address and whether it stands for a group.",
};

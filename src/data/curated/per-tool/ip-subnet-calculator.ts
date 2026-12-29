import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `An IPv4 address says who a device is, and the size after the slash says which other addresses are in the same network. This calculator takes both and writes out the network: its first and last address, the mask, and how many devices fit.

Type an address such as 192.168.1.100 and choose the size, or write them together as 192.168.1.100/24. An address with a mask, such as 10.0.0.5 255.255.255.192, works too.

## An example worked through
172.16.35.123/20 has 20 bits for the network and 12 for the devices, so the network holds 4,096 addresses.
- Network address: 172.16.32.0
- Broadcast address: 172.16.47.255
- Usable addresses: 172.16.32.1 to 172.16.47.254, which is 4,094
- Subnet mask: 255.255.240.0, wildcard mask: 0.0.15.255

The rows in binary show why. The mask has 20 ones, and everything to the right of them belongs to the device.

## Two addresses that no device gets
The first address names the network and the last one reaches every device in it. That is why a /24 has 256 addresses and 254 for devices. Two sizes are different: a /31 joins two routers and uses both addresses, as RFC 3021 allows, and a /32 is one single address.

## Private, public and the rest
Networks at home and in offices use 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. The result also tells you when an address belongs to another special range, such as 169.254 (a device that got no address from the router), 100.64.0.0/10 (shared by customers of one provider) or 224 to 239 (multicast).`,
	features: [
		"Address with a prefix, with a mask, or alone with the size from the list",
		"Network, broadcast, first and last usable address, mask and wildcard mask",
		"Right counts for /31 and /32, which have no broadcast address",
		"Names private, shared, link-local, loopback, multicast, documentation and reserved ranges",
		"A note when the address you typed is the network or broadcast address itself",
		"Address and mask in binary, and one button to copy all rows",
	],
	howToUse: {
		name: "How to work out a subnet",
		steps: [
			{ name: "Type the address", text: "Write an IPv4 address, with /24 or a mask after it if you know the size." },
			{ name: "Choose the size", text: "Pick the network size from the list or press one of the common sizes." },
			{ name: "Read the network", text: "The rows show the range, the masks and the number of usable addresses." },
			{ name: "Copy it", text: "Copy all puts every row on the clipboard as text." },
		],
	},
	faqs: [
		{ question: "How many devices fit into a /26?", answer: "62. A /26 leaves 6 bits, which gives 64 addresses, and the first and last one are not for devices." },
		{ question: "What is a wildcard mask for?", answer: "Cisco access lists and OSPF use it. It is the subnet mask turned around: 255.255.255.0 becomes 0.0.0.255." },
		{ question: "Why is 10.0.0.05 refused?", answer: "Some programs read a part with a zero in front as octal, so the same text can mean two addresses. Leave the zero out." },
		{ question: "What about classes A, B and C?", answer: "They stopped deciding the size of a network in 1993, when prefixes came in. Only the prefix or mask counts today." },
		{ question: "Does it work for IPv6?", answer: "No. The IPv6 calculator on this site handles those addresses and their prefixes." },
		{ question: "How do I cut a network into smaller ones?", answer: "Use the CIDR splitter, which lists every part of a network for a new prefix." },
	],
	seoDescription: "Type an IPv4 address with its prefix or mask and get the network, broadcast address, usable range, wildcard mask and number of devices that fit.",
};

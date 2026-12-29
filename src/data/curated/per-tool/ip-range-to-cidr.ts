import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a range of IPv4 addresses into the shortest list of CIDR blocks. 192.0.2.0 to 192.0.2.255 is one block, 192.0.2.0/24. A range like 10.0.0.5 to 10.0.0.20 needs five.

## Why a small range can need many blocks

A CIDR block has a fixed size, a power of two, and it can only start at a multiple of its size. 10.0.0.5 to 10.0.0.20 has 16 addresses, but a /28 with 16 addresses would have to start at 0 or 16. So the range is divided:

- 10.0.0.5/32, one address
- 10.0.0.6/31, two
- 10.0.0.8/29, eight
- 10.0.0.16/30, four
- 10.0.0.20/32, one

Together they cover exactly the range and not one address more. If your firewall may be a little generous, 10.0.0.0/27 covers it with one rule and 16 addresses extra. Whether that is acceptable is a decision about safety, and the tool does not make it for you.

## Where ranges come from

Hosting companies, offices and the whois entries of a network often give a first and a last address. Firewalls, cloud security groups, nginx (allow and deny) and routing tables want CIDR. Paste each line of the result as a rule of its own.

The largest possible answer for one range is 62 blocks. If you get many, check the two ends. A range ending in .254 or starting with .1 usually leaves out the network and broadcast address, and the full block was meant.

## The other direction

192.0.2.0/24 as a range is 192.0.2.0 to 192.0.2.255. The subnet calculator shows the first and last address of any block.`,
	features: [
		"Shortest exact list of blocks for any IPv4 range",
		"Never covers an address outside the range",
		"One block per line, ready for a firewall",
		"Checks that the first address is not behind the last",
		"Works for a single address and for the whole IPv4 space",
	],
	howToUse: {
		name: "How to convert a range to CIDR",
		steps: [
			{ name: "Enter the start", text: "Put the first address into Input." },
			{ name: "Enter the end", text: "Put the last one into End address." },
			{ name: "Run it", text: "Press Run IP Range to CIDR." },
			{ name: "Use the list", text: "Add every line, or widen the range to a full block if that is acceptable." },
		],
	},
	faqs: [
		{ question: "What does the number after the slash mean?", answer: "How many of the 32 bits are fixed. /24 leaves 8 bits free, which is 256 addresses." },
		{ question: "Can I convert an IPv6 range?", answer: "Not here. This tool takes IPv4 only." },
		{ question: "How many addresses are in a /29?", answer: "Eight. In a normal network six of them can be given to devices." },
		{ question: "How do I block a whole country?", answer: "That needs thousands of blocks that change every month. Use a list that is kept up to date." },
	],
	seoDescription: "Convert an IPv4 range into the shortest exact list of CIDR blocks for firewalls, nginx and cloud rules, with an explanation of why it is split.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Facts checked against RFC 4632 (CIDR), RFC 3021 (/31 links) and the AWS VPC
// user guide page "Subnet CIDR blocks" (five reserved addresses).
export const content: ManualToolContent = {
	whatItIs: `Give this subnet splitter a network such as 192.168.10.0/24 and a longer prefix such as /27, and it lists every smaller network with its first and last usable address. The list copies as text or downloads as CSV with broadcast addresses and host counts.

192.168.10.0/24 split into /27 gives eight subnets with 30 usable addresses each:

- 192.168.10.0/27, hosts .1 to .30
- 192.168.10.32/27, hosts .33 to .62
- 192.168.10.64/27, hosts .65 to .94
- and so on in steps of 32, up to 192.168.10.224/27, hosts .225 to .254

## Choosing the new prefix

Each step up in the prefix doubles the number of subnets and halves their size. From a /24:

- /25 gives 2 subnets of 126 hosts
- /26 gives 4 of 62
- /27 gives 8 of 30
- /28 gives 16 of 14
- /29 gives 32 of 6
- /30 gives 64 of 2

Start with the largest group you need to fit, add room to grow, and take the smallest subnet that holds it. Forty devices need a /26, because a /27 stops at 30.

Cloud networks keep more addresses for themselves. AWS reserves five in every subnet, not two, so a /28 there has 11 free addresses and not 14.

## If the address is not the start of a network

Type 10.0.0.5/30 and the tool works with 10.0.0.4/30, the network that contains it, and says so. A block can only start at a multiple of its size, which is why 192.168.10.16/27 does not exist.

## /31 and /32

A /31 has two addresses and both are usable. RFC 3021 allows this on links between two routers, where a broadcast address has no purpose. A /32 is a single address, common in firewall rules and for loopback interfaces. The usual "minus two" is not applied to either.

## Limits

The result is a set of equal parts. For subnets of different sizes, split once, keep the parts you want large and split one of the others again. One run lists at most 4,096 subnets, which is twelve steps: a /8 can go to /20, a /16 to /28. Only IPv4 is handled.`,
	features: [
		"Splits any IPv4 block from /0 to /32 into equal subnets, up to 4,096 at a time",
		"First and last usable address for each, and the count per subnet",
		"CSV download with network, range, broadcast address and usable addresses",
		"Plain CIDR list for firewalls, route tables and Terraform",
		"Corrects a host address to its network and tells you",
		"Correct counts for /31 and /32",
	],
	howToUse: {
		name: "How to split a network into subnets",
		steps: [
			{ name: "Enter the block", text: "Type the network with its prefix into IPv4 network (CIDR)." },
			{ name: "Set the size", text: "Enter a larger number under New prefix length. The summary shows how many subnets it makes and how many addresses each has." },
			{ name: "Choose the view", text: "Pick Ranges and host counts for planning, or CIDR only for pasting into a configuration." },
			{ name: "Split", text: "Press Split network, then copy the list or download it." },
		],
	},
	faqs: [
		{ question: "How many /24 networks are in a /16?", answer: "256. The difference is eight bits, and two to the power of eight is 256." },
		{ question: "Why are two addresses in each subnet not usable?", answer: "The first names the network itself and the last is the broadcast address, which reaches every host in it." },
		{ question: "How do I join subnets into a larger block instead?", answer: "Use the IP Range to CIDR tool with the first and last address. It returns the fewest blocks that cover the range." },
		{ question: "What is the subnet mask of a /27?", answer: "255.255.255.224. The mask has as many leading one bits as the prefix says, here 27. The IP Subnet Calculator shows mask and prefix for a single network." },
		{ question: "Does it split IPv6 networks?", answer: "No. An IPv6 address gets a message that points to the IPv6 calculator." },
	],
	seoDescription: "Split an IPv4 network into equal subnets and list each range, broadcast address and host count. Up to 4,096 subnets, with CSV download.",
};

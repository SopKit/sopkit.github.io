import type { ManualToolContent } from "../../tool-manual-content";

// Written from PublicIpTool.tsx. IPv4 was read on a real connection. The IPv6 answer was tested with a made-up reply, because the test machine has no IPv6.
// Sources: ipify.org, RFC 6598 (shared address space of providers), RFC 8981 (temporary IPv6 addresses)
export const content: ManualToolContent = {
	whatItIs: `Your public IP address is shown at the top of this page: the IPv4 address first and, if your connection has one, the IPv6 address below it. This is the address that websites, game servers and mail servers see when you connect.

## Who is asked

A browser does not know its own public address, so somebody outside has to look. When the page opens, it contacts two servers of ipify.org. api.ipify.org can be reached only over IPv4, and api6.ipify.org only over IPv6. Each sends back the address the request came from. ipify says that it does not log visitors. SopKit gets neither of the two answers.

If an ad blocker or a company network stops ipify.org, no address can be shown, and an error says so.

## Why IPv6 often says "None found"

On the connection this page was tested with, IPv4 answered at once and IPv6 did not. That is common and nothing is broken. Some providers do not offer IPv6 yet, some routers have it switched off, and many VPN apps block it on purpose. Practically all sites still work over IPv4.

If you have both, a site that supports IPv6 will normally see that address. This matters for allow lists: a server that lets in only your IPv4 address may refuse you, because you arrive over IPv6.

## Your address and the one in your settings

The number in the network settings of your phone or computer is a different one. It usually begins with 192.168., 10. or 172.16. to 172.31. and is valid only inside your home or office. The router gives these out and shows one public address to the rest of the world for all devices together.

Mobile networks and some home providers go a step further and put many customers behind one public IPv4 address. You cannot run a server from such a connection without help from the provider. A sign of it: the WAN address in your router begins with 100.64 to 100.127, or simply differs from the one shown here.

## Will it stay the same?

Probably not. Most home connections get a new IPv4 address from time to time, for example after the router was off for a while. On IPv6, the front half belongs to your connection, and phones and computers change the back half regularly to make tracking harder. For a fixed address you have to ask your provider, and it often costs extra.

## Checking a VPN

Note the address, switch the VPN on, and press "Check again". If the IPv4 address is the same as before, the VPN is not working for this browser. If it changed but your old IPv6 address is still there, part of your traffic goes around the VPN.`,
	features: [
		"Public IPv4 and IPv6 address, asked for separately",
		"Names the service that sees your request",
		"Says plainly when there is no IPv6 or no answer",
		"Copies each address on its own",
		"Check again after a change of network or VPN",
	],
	howToUse: {
		name: "How to find your IP address",
		steps: [
			{ name: "Open the page", text: "The lookup starts by itself and takes a second or two." },
			{ name: "Copy what you need", text: "Press Copy next to IPv4 address or IPv6 address. Most forms and support staff want the IPv4 one." },
			{ name: "Check a change", text: "After you switch the VPN, the Wi-Fi or mobile data, press Check again." },
		],
	},
	faqs: [
		{ question: "Is it dangerous if someone knows my IP address?", answer: "Rarely. Every site you visit sees it. It gives away your provider and a rough area, but not your name or street. An attacker could flood it with traffic, which is mainly a problem for gamers and people who run servers." },
		{ question: "Why is the location not shown here?", answer: "An address holds no location. Guessing it takes a second service, and that belongs to the IP address lookup page, where nothing is sent until you press a button." },
		{ question: "Do all devices at home have the same public IP address?", answer: "Over IPv4, yes, as long as they use the same router. Over IPv6 each device has its own address, and only the first part is the same." },
		{ question: "How do I get a new IP address?", answer: "Turn the router off for a few minutes, use mobile data, or use a VPN. A restart does not always help, because some providers give you the old address again." },
		{ question: "Does private browsing hide my IP address?", answer: "No. It only stops the browser from keeping history and cookies on your device." },
	],
	seoDescription: "See the public IPv4 and IPv6 address of your connection, checked separately through ipify.org. Tells you honestly when there is no IPv6.",
};

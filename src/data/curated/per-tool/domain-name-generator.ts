import type { ManualToolContent } from "../../tool-manual-content";

// Label rules: RFC 1035 section 2.3.4 (63 octets), RFC 5891 section 4.2.3.1 (hyphens).
export const content: ManualToolContent = {
	whatItIs: `Enter one to three words and this page builds domain names from them that a registrar can accept, with up to 12 endings such as .com, .in, .shop and .co.uk. It does not know which ones are taken, so the last step is to copy the list into a registrar's bulk search.

## Five ways to build one

For green tea with the limit at 15 characters the page makes 23 names, so 46 addresses with .com and .in:

- joined: greentea
- swapped: teagreen
- with a hyphen: green-tea
- a short word in front: getgreentea, trygreentea, mygreentea
- a short word behind: greenteahq, greenteashop, greentealab

Untick the ways you do not like. The short words are the ones that companies fall back on when the plain name is gone.

## Your words are cleaned first

Only the letters a to z, the digits and the hyphen can stand in a normal domain name. My Shop & Co becomes myshopandco, Joe's Café becomes joescafe, and a pasted web address loses its https:// and www. A name can have at most 63 characters before the dot, cannot start or end with a hyphen, and cannot have two hyphens in the third and fourth place, since that pattern marks encoded names. The page never shows a name that breaks these rules.

Names in Hindi, Arabic or Chinese letters exist too. They are stored in an encoded form that starts with xn--, which this page does not produce.

## Reading the list

The number under each name is its length. A second note appears when the same letter ends one word and starts the next, as in pressshop, where people will drop an s. Such names are not wrong, but you will spell them out for years.

Three small tests are worth more than any score. Can a person write it down after hearing it once? Does it still read well in small letters without gaps? Does the version with another ending belong to somebody in your trade? If a rival sits on the .com, half of your visitors may end up there.

## Endings

.com is what people type when they are not sure. A country ending such as .in or .co.uk tells visitors where you are. .app, .dev and .shop often have the plain word free when .com does not. Look at the renewal price as well as the first year: with newer endings the two can be far apart.

## After you find a free one

Register it soon and in your own name, not in that of the web designer. Turn on automatic renewal. If you are choosing the business name at the same time, check the trade mark register before you pay, because a free domain gives you no right to a name that somebody has protected.`,
	features: [
		"Every name follows the technical rules for domain labels",
		"Twelve endings to tick, from .com to .co.uk",
		"Accents, apostrophes and & turned into plain letters",
		"Limits of 10, 15, 20 or 63 characters",
		"Note when a letter doubles where two words meet",
		"One button copies all addresses, one on each line",
	],
	howToUse: {
		name: "How to find a domain name to register",
		steps: [
			{ name: "One to three words", text: "Your brand, product or subject. Spaces are fine." },
			{ name: "Tick How to build the name", text: "Switch off the hyphen version if you will say the address on the phone." },
			{ name: "Tick the Endings", text: "Two or three are enough, or the list gets long." },
			{ name: "Copy", text: "Paste the list into a registrar's bulk search. For a single name, use the ICANN lookup link." },
		],
	},
	faqs: [
		{ question: "Does this check whether a domain is available?", answer: "No. That needs a live question to the registry, and this page sends nothing. The copied list goes straight into the bulk search that most registrars offer." },
		{ question: "Are hyphens bad in a domain name?", answer: "They are allowed. The problem is speech: you will say the word hyphen each time, and people will forget it." },
		{ question: "How long can a domain name be?", answer: "63 characters before the dot. Names people remember are usually under 15." },
		{ question: "Should I buy several endings?", answer: "Buy the .com or your country's ending as the main one. A second makes sense if confusion would cost you customers." },
		{ question: "What does it mean if a name shows as registered but has no site?", answer: "Somebody owns it and may be saving it or selling it. The registrar's search often shows whether there is a price." },
		{ question: "Can I use capital letters?", answer: "You can write them on a card, as in GreenTea.in. The system treats both forms as the same address." },
	],
	seoDescription: "Turn one to three words into valid domain names: joined, swapped, hyphenated or with a short word added, across 12 endings. Copy the list to a registrar.",
};

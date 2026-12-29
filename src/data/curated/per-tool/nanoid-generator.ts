import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Create Nano IDs: short random names such as nLlHb4N9GmKZyWMVeSqp2 that are safe in a web address. They do the work of a UUID with 21 characters in place of 36.

## Why shorter is no weaker

A Nano ID uses 64 signs, the letters, the digits, _ and -. Each stands for 6 bits, so 21 of them hold 126 bits of chance. A UUID version 4 has 122. The numbers come from the random source of your browser that is meant for cryptography, not from Math.random.

## How long should it be?

The length decides how likely two equal IDs are. With 21 characters, you could make a thousand IDs each second for millions of years before a repeat becomes likely. With 10 characters, you have 60 bits, and a repeat becomes likely after about a billion IDs. That is enough for a link shortener with some thousand entries, if the database also checks for a repeat. Below 8, always check.

Shorter also means easier to guess. If the ID is the only lock on a private page, stay at 21.

## Where they fit, and where not

They suit public links, file names, keys in the browser and test data. For the primary key of a large table, random IDs have a disadvantage: new rows land all over the index and make it slow. IDs that begin with the time, such as ULID or UUID version 7, avoid that.

A - at the start can annoy you: a command line reads it as an option, and a double click selects only a part of the ID. Generate a new one in that case.`,
	features: [
		"21 characters by default, 1 to 128 possible",
		"Up to 1,000 IDs at once",
		"Random source made for cryptography",
		"Signs that need no coding in a URL",
		"One ID per line",
	],
	howToUse: {
		name: "How to generate Nano IDs",
		steps: [
			{ name: "Set the count", text: "From 1 to 1,000." },
			{ name: "Set the length", text: "Keep 21 unless you need short links." },
			{ name: "Run it", text: "Press Run Nano ID Generator." },
			{ name: "Copy", text: "Take one line or the whole list." },
		],
	},
	faqs: [
		{ question: "Is it compatible with the nanoid package?", answer: "Yes. It uses the same 64 signs and the same standard length." },
		{ question: "Can I choose my own alphabet?", answer: "Not here. In the package, customAlphabet does that." },
		{ question: "Are the IDs stored anywhere?", answer: "No. They are made in your browser and gone when you close the page." },
		{ question: "Can I use one as a password?", answer: "Yes. 21 random signs are far stronger than most passwords." },
	],
	seoDescription: "Generate Nano IDs with 21 characters or any length from 1 to 128, up to 1,000 at once, from a cryptographic random source. Safe in URLs.",
};

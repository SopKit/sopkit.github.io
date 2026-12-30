import type { ManualToolContent } from "../../tool-manual-content";

// Written from UuidGeneratorTool.tsx and src/lib/text/uuid.ts. Results were read from the running page;
// the version 5 value and the date of the version 7 example match RFC 9562, appendix A.
export const content: ManualToolContent = {
	whatItIs: `Five random UUIDs are ready when the page opens. Change the number to anything up to 10,000, press New UUIDs for others, and copy the whole list or save it as a text file. GUID is Microsoft's word for the same thing.

## Version 4, 7 or 5?

Version 4 is random and the right choice when nothing speaks against it. It says nothing about when or where it was made.

Version 7 begins with the time in milliseconds, so newer IDs sort after older ones. That suits the primary key of a big database table: new rows are added at the end of the index and not all over it. The price is that anybody who sees the ID can read when it was made. A list of version 7 IDs made here is always in ascending order, even when all of them come from the same millisecond.

Version 5 is calculated from a name and a namespace, and the same pair always gives the same result. www.example.com in the namespace Domain name is 2ed6657d-e927-568b-95e1-2665a8aea6a2, here and in every other program that follows the standard. It is useful when two systems must arrive at the same ID without talking to each other.

## Reading an ID you already have

Paste one into Check a UUID. For 017F22E2-79B0-7CC3-98C4-DC0C0C07398F, the example in RFC 9562, the page answers: version 7, made at 2022-02-22 19:22:22 UTC. Versions 1 and 6 hold a time as well. The first digit of the third group is the version, so you can often tell without any tool: 7CC3 means version 7.

## How likely is a duplicate?

A version 4 UUID has 122 random bits, which gives about 5.3 × 10^36 values. You would need some 2.7 × 10^18 of them for an even chance that two are equal. In practice, duplicates come from copied data or from a poor source of randomness. The random bits here come from crypto.getRandomValues, the browser's generator for cryptographic use, and not from Math.random.

A UUID is a name, not a password. For a session token or a reset link, take a value made for that purpose.`,
	features: [
		"Versions 4, 7 and 5 as described in RFC 9562",
		"1 to 10,000 at once, as text to copy or as a .txt file",
		"Six formats: small, capitals, without hyphens, braces, urn:uuid: and quoted for code",
		"Ready namespaces for domain names, web addresses, OID and X.500, or your own",
		"Reads the version and, where there is one, the date of an existing UUID",
	],
	howToUse: {
		name: "How to generate UUIDs",
		steps: [
			{ name: "Choose the Version", text: "Version 4 for general use, version 7 for database keys, version 5 for an ID from a name." },
			{ name: "Say how many", text: "Enter a whole number under How many. For version 5 there is a Name field in its place." },
			{ name: "Pick the Format", text: "For example In braces for the Windows registry, or Quoted for a list in source code." },
			{ name: "Copy", text: "Use Copy all, or Download .txt for a long list." },
		],
	},
	faqs: [
		{ question: "Is a GUID the same as a UUID?", answer: "Yes. Microsoft programs often show it in capitals and braces, and both can be chosen under Format." },
		{ question: "Can I make UUIDs without this page?", answer: "Yes. crypto.randomUUID() in a browser or Node.js and uuid.uuid4() in Python give version 4, and uuidgen does it on macOS and most Linux systems." },
		{ question: "Do capital letters matter?", answer: "Not to the standard, which asks programs to accept both and to write small letters. A program that compares IDs as text can still see a difference, so keep one form." },
		{ question: "Should I store it as text?", answer: "Use the UUID type of your database if there is one. It takes 16 bytes, while the text form has 36 characters." },
		{ question: "Which version is 00000000-0000-0000-0000-000000000000?", answer: "None. It is the nil UUID and stands for no value." },
	],
	seoDescription: "Make up to 10,000 UUIDs of version 4 or 7, or a version 5 UUID from a name. Six formats, and a check that reads the version and date of an existing one.",
};

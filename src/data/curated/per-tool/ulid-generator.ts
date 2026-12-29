import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Create ULIDs: IDs with 26 characters that begin with the time. Sorted as text, they are in the order in which they were made, and a database index stays compact.

## What is inside

01MB1SWTF3 6ZPZJC1MZK0MPR2D

The first 10 characters are the time in milliseconds since 1970, the other 16 are 80 bits of chance. The alphabet leaves out I, L, O and U, so nobody confuses 1 with I or 0 with O. Capitals and small letters mean the same.

IDs made in the same millisecond count up in the last character. Look at a list from this page: D, E, F, G. That keeps the order right within the millisecond too, as the ULID specification describes it.

## ULID or UUID?

- UUID version 4 is known everywhere but has no order. Each new row lands at a random place in the index
- UUID version 7 begins with the time as well and has been a standard since 2024, RFC 9562. PostgreSQL 18 creates it by itself. For a new project with a uuid column, it is the better choice
- A ULID is 10 characters shorter and easier to read aloud. It has the same 128 bits, so it can be stored in a uuid column after converting

## What an ID gives away

Anyone can read the time from it. A user ID shows when somebody signed up, an order ID when he bought. And since IDs from one millisecond count up, neighbours can be guessed. Do not use a ULID as a secret link.`,
	features: [
		"26 characters, sortable as text",
		"Counts up within one millisecond",
		"Alphabet without I, L, O and U",
		"Up to 1,000 at once",
		"Random part from a cryptographic source",
	],
	howToUse: {
		name: "How to generate ULIDs",
		steps: [
			{ name: "Set the number", text: "From 1 to 1,000." },
			{ name: "Run it", text: "Press Run ULID Generator." },
			{ name: "Check the order", text: "The list is sorted already." },
			{ name: "Copy", text: "Paste the IDs into your data or test." },
		],
	},
	faqs: [
		{ question: "Can I read the time from a ULID?", answer: "Yes, the first ten characters are the time in base 32. Most ULID libraries have a function for it." },
		{ question: "Will it still work in the future?", answer: "Yes, until the year 10889. Then the ten characters are used up." },
		{ question: "Are small letters allowed?", answer: "Yes, but choose one form, because a database compares them as different texts." },
		{ question: "Are two equal ULIDs possible?", answer: "In theory. With 80 random bits in each millisecond, it does not happen in practice." },
	],
	seoDescription: "Generate ULIDs, sortable 26-character IDs with a time stamp and 80 random bits. Up to 1,000 at once, in order even within one millisecond.",
};

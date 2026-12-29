import type { ManualToolContent } from "../../tool-manual-content";

// Written from SnowflakeDecoderTool.tsx and src/lib/dev/snowflake.ts, tested in tests/unit/url-net-tools.test.ts.
// Sources: docs.discord.com/developers/reference (example ID 175928847299117063, format, after=), docs.x.com/fundamentals/x-ids
export const content: ManualToolContent = {
	whatItIs: `Paste a Discord or X (Twitter) ID, or a link that contains one, and see the exact moment it was created. The date is hidden in the number itself, so this works without an account, without the API and even for messages that are deleted by now.

## What is inside the number

A snowflake packs three things into one long number. Read as binary, the 42 bits at the front count milliseconds since a fixed start, the next 10 say which machine made the ID, and the last 12 are a counter that keeps IDs apart.

The example from Discord's own documentation is 175928847299117063. Cut off the last 22 bits, and 41944705796 milliseconds are left. Discord counts from the first second of 2015, so the ID was made on 30 April 2016 at 11:18:25.796 UTC, by worker 1 and process 0, with the counter at 7.

X started its count on 4 November 2010. Its number 1234567890123456789 belongs to 2 March 2020, 19:54:56 UTC. Read as a Discord ID, the same number would give another date about four years later, so make sure that Service is right. Links to x.com, twitter.com and discord.com set it for you.

## What people look up

- The age of a Discord account: the user ID was made when the account was. Accounts that are a few days old and offer you a prize deserve suspicion.
- When a post was really made, if a screenshot shows only "2h".
- The start of a server or a channel, whose IDs work the same way.

In Discord, IDs become visible after you switch on Developer Mode in the settings under Advanced. Then right-click a name or a message.

## The other direction

"Date to ID" gives the smallest ID a moment could have. Programs need it to read a channel from a certain day on: set it as after= in a Discord request, or as since_id= at X. For 1 January 2026, 0:00 UTC, the Discord value is 1456074443980800000. The date field uses your own time zone, so the number differs from country to country.

## Where the date means nothing

Short numbers are not snowflakes. Posts on X before November 2010 and old X accounts have simple running numbers, and the first post of all has the number 20. The page warns you when a number points to the first hour of the count.

Other services use the same idea with other start dates or another split of the bits. "Another service, with its own start" lets you enter the start in milliseconds. It helps only if the service also uses 22 bits after the time, which Instagram, for example, does not.

## For programmers

Never store these IDs as a JavaScript number. 1234567890123456789 silently becomes 1234567890123456800, because a normal number is exact only up to about 9 quadrillion. APIs send IDs as text for that reason. Use a string or BigInt.`,
	features: [
		"Creation time in your time zone, in UTC and as Unix time",
		"Reads IDs out of Discord and X links and mentions",
		"Worker, process or data center and counter",
		"Time code for a Discord message that each reader sees in local time",
		"Date to ID for API requests",
		"Own start date for other services with the same layout",
		"Exact with all 19 digits",
	],
	howToUse: {
		name: "How to get the date from a snowflake ID",
		steps: [
			{ name: "Copy the ID", text: "In Discord, right-click with Developer Mode on. At X, copy the link of the post." },
			{ name: "Paste it", text: "Put it into Snowflake ID or link and check that Service shows Discord or X." },
			{ name: "Read the date", text: "Created shows your local time. The UTC line below is the one to quote." },
			{ name: "Copy it", text: "Copy date (UTC) takes the time in a form that every program understands." },
		],
	},
	faqs: [
		{ question: "How do I check how old a Discord account is?", answer: "Turn on Developer Mode, right-click the person, choose Copy User ID and paste it here. The result is the moment the account was created." },
		{ question: "Can I find a user's name from an ID?", answer: "No. The number holds a time, a machine and a counter, and nothing about the person." },
		{ question: "Can somebody fake the date?", answer: "Not in a real ID, since the server makes it. Somebody can show you the ID of another message, though, so take it from the original and not from a screenshot." },
		{ question: "Do edited messages get a new ID?", answer: "No. The ID keeps the time of the first version." },
		{ question: "Why do two IDs of the same second differ so much?", answer: "One second is 1000 steps of time, and each step is multiplied by 4,194,304 to make room for the machine and the counter." },
		{ question: "Is this the same as a UUID or ULID?", answer: "No. Those have 128 bits and need no central numbering of machines. A snowflake has 64 bits and fits into a normal database integer." },
	],
	seoDescription: "Turn a Discord or X (Twitter) ID or link into its exact creation date in UTC and local time. Also makes the ID for a date, for API requests.",
};

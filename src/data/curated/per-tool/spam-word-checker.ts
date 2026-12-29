import type { ManualToolContent } from "../../tool-manual-content";

// Written from SpamWordChecker.tsx and src/lib/privacy/spam-rules.ts. Rules and scores: github.com/apache/spamassassin (rules directory, Apache License 2.0).
// Sender rules and the 0.3% complaint limit: support.google.com/mail/answer/81126
export const content: ManualToolContent = {
	whatItIs: `Paste an email and this checker shows which wording rules of SpamAssassin it breaks, with the points each one costs. SpamAssassin is an open-source spam filter that many mail hosts run, and by default it marks a message as spam at 5 points.

## Rules with points, words without

Most lists of "spam trigger words" have no source. The rules used here do: they are the ones that the SpamAssassin project publishes, with the points from its own score file. Some of them are surprising. "Dear friend" at the start costs 2.6 points, "100% guaranteed" 2.7. The word "free" costs nothing.

The familiar trigger words are still marked in yellow, because clients and bosses ask about them. They carry no points here. An honest shop may write "free delivery".

## The sample message

Load example gives you a caricature of a prize mail with the subject "YOU HAVE WON A PRIZE!!!". Three rules match:

- "100% guaranteed": 2.699 points
- the greeting "Dear friend": 2.604 points
- a subject in capitals only: 0.5 points

Together that is 5.8, over the limit from words alone. The page also points at the bit.ly link, whose real target nobody can see, and at the row of exclamation marks. Remove the greeting and the guarantee, and the total falls to 0.5.

## What this cannot tell you

A total of 0 does not mean that the mail arrives in the inbox. SpamAssassin has hundreds of other rules, for the sending server, blocklists, missing headers and the look of the HTML, and none of those can be tested from pasted text. Gmail and Outlook do not use it at all. Google tells senders to prove their domain with SPF or DKIM and to keep the share of spam complaints below 0.3%.

So work in this order:

- Set up SPF, DKIM and DMARC for the domain you send from.
- Write only to people who asked for it, and make leaving easy.
- Then polish the wording.

## Links and form

The second list on the page needs no filter rules, just common sense. It reports links that show one address and open another, links to a bare IP address, short links, a text that is mostly capitals, and mails that consist of one large picture. For those points you need to paste the HTML code of the message. In Gmail you get it with Show original.

The rules are English. A Hindi or Spanish mail will usually score 0 whatever it says.`,
	features: [
		"Published SpamAssassin rules with their real point values",
		"Subject and message are tested separately and added up",
		"Shows the exact words that triggered each rule",
		"Marks common trigger words in the text, without inventing points",
		"Finds links that show one address and open another",
		"Accepts plain text or HTML code",
	],
	howToUse: {
		name: "How to check an email for spam words",
		steps: [
			{ name: "Subject", text: "Enter the Subject line. Capitals and false replies are judged there." },
			{ name: "Message", text: "Paste the text or HTML into Message, as text or HTML." },
			{ name: "Points", text: "Look at SpamAssassin text rules and rewrite what costs a point or more." },
			{ name: "Links", text: "Go through Links and form if the box appears, then check your domain's SPF and DKIM." },
		],
	},
	faqs: [
		{ question: "What is a good spam score?", answer: "In SpamAssassin, lower is better and 5 is the usual limit. Text without any rule match has 0 points here." },
		{ question: "Which words should I avoid in an email?", answer: "Phrases that open with \"Dear friend\" or promise \"100% guaranteed\" cost the most in the published rules. Single words such as free or offer cost nothing on their own." },
		{ question: "Why does my mail go to spam with a score of 0?", answer: "Usually because of the sender and not the text: a new domain, missing DKIM, a poor list or earlier complaints." },
		{ question: "Does Gmail use this list?", answer: "No. Google uses its own system and does not publish word lists." },
		{ question: "Do pictures raise the spam score?", answer: "A mail that is only one picture is suspicious to filters and useless to readers who block pictures. Put the message in real text." },
		{ question: "Is my email stored?", answer: "The text is compared with the rules inside your browser and is gone when you close the tab." },
	],
	seoDescription: "Check an email against published SpamAssassin wording rules, with real points out of 5, and see trigger words marked. Wording is one part of spam filtering.",
};

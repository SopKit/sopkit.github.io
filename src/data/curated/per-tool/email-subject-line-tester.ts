import type { ManualToolContent } from "../../tool-manual-content";

// Written from EmailSubjectLineTester.tsx and src/lib/privacy/subject-line.ts. CAN-SPAM rule on subject lines: ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business
export const content: ManualToolContent = {
	whatItIs: `Type a subject line and see it the way an inbox shows it: cut off at the edge, with the sender above and the preview text behind it. Below that, the page lists what is worth changing, such as shouting capitals, a false "Re:" or a merge field that may stay empty.

You will not find a score from 0 to 100 here. Open rates depend on who knows the sender, how often they write and what the mail is about. No formula reads that from eight words.

## Where the line gets cut

There is no fixed number of characters. A phone shows as much as fits its width, and an M takes more room than an i. The preview therefore uses real text at a typical width and lets the browser cut it, which is how a mail app works too.

What follows from this: put the news at the start. "Your invoice for March is ready" survives any screen. "Great news from the team at Example Shop: your invoice" may lose its only useful word.

## The grey text behind it

Most inboxes show a few words after the subject. If you set no preview text, they take the first words of the message, and in a newsletter that is often "View this email in your browser". Write one short sentence that adds something the subject does not say.

## The sample, note by note

Load example fills in "RE: YOUR ORDER IS WAITING!!! Finish it today and save 20% on everything" without preview text. The page answers with four notes:

- Fix: it starts like a reply, but nobody wrote before. The US CAN-SPAM Act forbids subject lines that mislead about the content.
- Fix: three exclamation marks in a row.
- Check: 71 characters is long. On the phone preview it ends at "Finish it".
- Check: the preview text is missing.

A calmer version is "Your basket is saved until Friday" with the preview "20% off everything you put in it". That is 33 characters and gets no note at all.

## What about spam words?

Single words such as "free" do not send a mail to the junk folder, so they get no warning here. The page does check the subject against the published rules of SpamAssassin, a filter that many mail servers run. If one matches, the note names the rule and its points. To test the message itself, use the spam word checker.

If you have a list, the best judge is an A/B test: send two versions to small random groups, wait, and send the better one to the rest. Decide in advance how long you wait, and count clicks as well. Apple Mail can load pictures in advance, which makes opens look higher than they are.`,
	features: [
		"Inbox preview at phone and computer width, cut by the browser itself",
		"Character count that counts an emoji once",
		"Finds merge fields such as {{first_name}} that may stay empty",
		"Warns about false replies, repeated marks and all capitals",
		"Compares the preview text with the subject",
		"Names the SpamAssassin rule when a subject matches one",
	],
	howToUse: {
		name: "How to test a subject line",
		steps: [
			{ name: "Write the subject", text: "Type it under Subject line. The length is counted below the field." },
			{ name: "Add the preview text", text: "Fill in Preview text with the words you want after the subject." },
			{ name: "Look at the inbox", text: "Add a Sender name and check under In the inbox which words are still visible." },
			{ name: "Work through the notes", text: "Points marked Fix come first. Those marked Check depend on your readers." },
		],
	},
	faqs: [
		{ question: "How long should an email subject line be?", answer: "Short enough that the important words come first. On a phone roughly the first 35 to 45 characters are visible, depending on the letters and the app." },
		{ question: "Does the word free send my email to spam?", answer: "Not by itself. Filters look at the sender, the links and earlier complaints far more than at one word." },
		{ question: "Should I use emoji in a subject?", answer: "One is fine if the line works without it. They look different on each system, and screen readers read their names aloud." },
		{ question: "Why is there no open rate prediction?", answer: "Because it would be invented. Only a test with your own readers shows how a line performs." },
		{ question: "Is Re: allowed in a newsletter?", answer: "It suggests a conversation that never happened. In the United States a misleading subject line breaks the CAN-SPAM Act, and readers tend to report such mails." },
	],
	seoDescription: "See how a subject line and preview text look in a phone and desktop inbox, and get notes on length, capitals, false Re: and merge fields. No invented score.",
};

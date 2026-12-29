import type { ManualToolContent } from "../../tool-manual-content";

// Written from DataBreachChecker.tsx and src/lib/privacy/pwned-range.ts. Range API: haveibeenpwned.com/API/v3#PwnedPasswords. Email lookup: api.xposedornot.com.
export const content: ManualToolContent = {
	whatItIs: `Two separate checks: has this password ever appeared in a leak, and in which known breaches does this email address occur? The first uses the list of Have I Been Pwned, the second the free database of XposedOrNot.

## How a password can be checked without sending it

Typing your password into a website is usually a bad idea, so here is exactly what happens. Your browser calculates the SHA-1 hash, a fingerprint of 40 characters. For "password123" it begins with CBFDA. These five characters go to Have I Been Pwned, which answers with every leaked hash that starts the same way, about 2,000 of them. Your browser then looks for the full fingerprint in that answer. The service cannot know which one you were looking for, or whether there was a match.

You can watch this yourself: open the developer tools, choose the Network tab and press Check Password. If you still feel uneasy, test an old password and not the current one.

## What the numbers mean

"password123" had been seen 2,266,677 times when we checked on 30 December 2026. Programs that attack accounts begin with exactly this list, so even a count of 1 is reason enough to stop using a password.

"Not in the list" is weaker news than it sounds. Your dog's name with a birth year may never have leaked and can still be guessed in minutes by somebody who knows you. Length helps most: four or five random words, or a string from a password manager.

## The email check

This one works differently. The complete address is sent to XposedOrNot, because the lookup is not possible without it. Use it for your own addresses.

The answer is a list of company names. For the test address test@example.com it is long, over 200 entries, because people have typed that address into forms for years. For yours, take each name as a task: change the password there, and change it at every other site where you used the same one. Then turn on two-step sign-in for your mailbox first. Whoever controls the mailbox can reset everything else.

A name on the list does not mean that your password was in it. Some leaks contained only addresses, others phone numbers or birthdays. The website of the service, or a search for the company and the word "breach", tells you which.

## What neither check can see

Leaks become known months or years late, and many never do. Passwords stolen by malware on your own computer may appear in no public list. If you notice sign-ins that were not you, act on that and not on a clean result here.

Both services sit outside our control. If one of them does not answer, the page says so and shows no result.`,
	features: [
		"Sends only 5 of the 40 characters of the password's hash",
		"Shows how many times a password was seen in leaks",
		"Lists the names of the breaches that contain an email address",
		"Says clearly when a service did not answer",
		"Show button to check what you typed",
		"No account and no copy of what you enter",
	],
	howToUse: {
		name: "How to check for leaked passwords and emails",
		steps: [
			{ name: "Enter a password", text: "Type it under Password to check. Show makes it readable if nobody is looking over your shoulder." },
			{ name: "Check Password", text: "Press the button. If the answer is Leaked, replace the password wherever you use it." },
			{ name: "Enter your address", text: "Write it under Email address to check and press Check Email." },
			{ name: "Work through the list", text: "Change the password for each service named, starting with your mailbox and your bank." },
		],
	},
	faqs: [
		{ question: "Is it safe to type my password here?", answer: "The password stays in the page, and only the first five characters of its hash are sent. You can confirm that in your browser's Network tab." },
		{ question: "Has my email been hacked if it is on the list?", answer: "Not necessarily. It means that a company which had your address lost data. Your mailbox is at risk if you used the same password there." },
		{ question: "Why is my email missing here but listed on haveibeenpwned.com?", answer: "The two services collect different breaches. Checking both gives a fuller picture." },
		{ question: "Which password should I change first?", answer: "The one for your email account, then banking, then every site that shares a password with a breached one." },
		{ question: "Can I have my data removed from a leak?", answer: "No. Copies circulate among strangers, so the only remedy is to make the leaked password worthless." },
		{ question: "Should I change passwords regularly?", answer: "Security agencies such as NIST in the US advise against fixed intervals. Change a password when there is a sign that it leaked." },
	],
	seoDescription: "Check whether a password is in the Have I Been Pwned list by sending 5 characters of its hash, and which known breaches contain your email address.",
};

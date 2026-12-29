// Results copied from the running page. Method: zxcvbn (Wheeler, USENIX Security 2016), own implementation in
// src/lib/security/password-strength.ts. Lists: SecLists 10k-most-common (MIT), EFF large word list (CC BY).
// Advice on length: NIST SP 800-63B-4, section 3.1.1.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a password and see roughly how many guesses it would take to find it, and which parts make it easy. The checker looks for the things guessing programs try first: common passwords, words, names, dates, keyboard lines and repetitions.

That is different from counting capitals and symbols. P@ssw0rd2024! has 13 characters, all four types, and passes the rules of most sites. Here it gets Fair, with about 10^7 guesses. The first eight characters are "password", number 2 on the lists, with a swapped a and o. What follows looks like a year.

## Reading the result

Beside the verdict you see four times, because the same password falls at very different speeds:

- 100 tries an hour, on a website that locks you out for a while
- 10 a second, on a website without such a limit
- 10,000 a second, after a theft from a site that stores passwords with a slow method
- 10 billion a second, after a theft from a site that used a fast hash

You rarely know which kind of site you are dealing with. Plan for the last line.

## Some passwords and what came out

- sunshine: Very weak, one of the most common of all
- Sunshine1: Weak. The capital and the 1 cost an attacker a second
- 15081994: Weak, a date
- Summer2025!: Fair, 52 minutes at 10,000 a second
- TobiasBerlin1987: Good, 10 days at the same speed, although it has 16 characters
- sketch-otter-canyon-verify: Strong, four random words

## Why a random password may look too weak

The checker cannot see how a password was made. Where it finds no pattern, it counts ten tries for each character, which is right for something a person invented and too low for real chance. For xK4#mQ9z it therefore says 10^8. If a generator made those eight characters, the true number is far higher, and a line below the times says so.

## Your dog, your street and other blind spots

It has 10,000 common passwords, 7,776 English words and some patterns. It does not know the name of your dog, your street, the lyrics you like or words in other languages. An attacker who knows you will try those first. So the result is a ceiling: a password can be worse than shown here, for example because it was in a data leak. This page does not look that up, since it would have to send something about your password to another server.

## Safer ways to test

Do not make a habit of typing real passwords into websites, this one included. Test one of the same build: the same number of words, digits in the same place. If "Winter2023!" is bad, your own season and year are as bad.

To repair a weak password, throw it away instead of decorating it. A password manager can hold a different random one for each account. For those you type by hand, take five or six words that dice or a generator chose, not words you find fitting.`,
	features: [
		"Estimates guesses instead of counting types of character",
		"Finds the 10,000 most common passwords, also backwards and with swapped letters",
		"Names the exact characters that are a word, date, year, keyboard line or repetition",
		"Times for four kinds of attack, from a login form to a stolen list",
		"Field is hidden at first and closed to autofill and spell checking",
		"Both word lists come from this site; nothing is looked up elsewhere",
	],
	howToUse: {
		name: "How to check a password",
		steps: [
			{ name: "Type a similar password", text: "Put one that is built like yours into Password. The eye button shows what you typed." },
			{ name: "Look at Time to guess it", text: "The last line, 10 billion a second, is the one a good password should survive." },
			{ name: "Read what was found", text: "What makes it easier to guess lists each pattern with its position." },
			{ name: "Replace it", text: "If the verdict is Good or less, make a new random password and use it at one site only." },
		],
	},
	faqs: [
		{ question: "Why is my password weak although the site accepted it?", answer: "Sites mostly check for length, a capital and a digit. Attackers know those rules too and try Password1 and Summer2025! first." },
		{ question: "Does it check whether my password was leaked?", answer: "No. It only knows the 10,000 most common ones. A password missing from that list may still be in a leak." },
		{ question: "What does 10^7 guesses mean?", answer: "A 1 with seven zeros: ten million. Each step up in that number makes the search ten times longer." },
		{ question: "Is a long sentence a good password?", answer: "A sentence from a song, film or book is not, because such lines are collected and tried. Words picked by chance are." },
		{ question: "Are capitals and symbols useless?", answer: "In random passwords they help. Added to a word in the usual places, first letter and last character, they give an attacker only a few more variants to try." },
		{ question: "Is what I type saved?", answer: "No. It is not stored, not put in the address of the page and not part of the visitor statistics. It is gone when you close the tab." },
	],
	seoDescription: "See how many guesses a password would survive, how long that takes at four attack speeds, and which word, date or keyboard pattern gives it away.",
};

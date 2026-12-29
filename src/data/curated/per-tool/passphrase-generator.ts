// Word list: EFF large list, 7,776 words, https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases (CC BY).
// Times computed by src/lib/security/passwords.ts at 10 billion guesses a second.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Six random words such as "tulip-canyon-bagel-swirl-otter-sketch" make a password you can remember and nobody can guess. This page draws the words from the large list of the Electronic Frontier Foundation, 7,776 English words chosen to be easy to spell, and shows how strong the result is.

## How many words?

Each word adds 12.9 bits, since there are 7,776 choices for it. At 10 billion guesses a second, finding the right one takes on average:

- 4 words, 51.7 bits: about 2 days
- 5 words, 64.6 bits: about 45 years
- 6 words, 77.5 bits: about 350,000 years
- 7 words, 90.5 bits: thousands of times longer again

Six is what the EFF recommends, and the default here. Four are enough where the speed of guessing is limited, for instance for a Wi-Fi guest network or a computer login. Take seven or more for something that must hold for decades, like an encrypted backup.

These figures already assume that the attacker has the list and knows you used it. The strength comes from the draw and nothing else.

## Do not improve it

Pressing the button until a "nice" phrase appears is harmless a few times. Swapping words for others you like is not: people pick from a few hundred favourites, and the calculation above no longer holds. The same goes for putting the words into an order that makes sense.

To remember a phrase, invent a small scene with the words in their order. After typing it a few times on the first day it sits.

## Capitals, digits and the character between words

Capital first letters adds no strength, because an attacker needs only one extra try for that variant. It is there for sites that demand a capital. Add a digit at the end puts in one random digit, worth 3.3 bits, about a quarter of a word.

Between the words you can have a hyphen, a space, a dot, an underscore or nothing. The words can even be run together safely, as no word on the list is the beginning of another one. A space is the quickest to type on a phone, but some forms cut spaces off or refuse them.

Six words with hyphens have around 47 characters. If a site stops at 20 or 32 characters, do not squeeze a passphrase in: a random password is stronger for that length.

## Where a passphrase is the right choice

Use one for the handful of secrets you type yourself: the password manager, the login of your computer, the disk encryption, an SSH key. For everything else let the manager keep random passwords. You will never type those, so there is no reason for them to be readable.

## The same with dice

The list has 7,776 entries because that is 6 × 6 × 6 × 6 × 6. The EFF publishes it with a five-digit number for each word, so you can roll five dice per word and look it up. That is slower, and the best option if you do not trust the device in front of you.`,
	features: [
		"EFF large word list with 7,776 words, loaded with the page",
		"3 to 20 words, six by default",
		"Hyphen, space, dot, underscore or nothing between the words",
		"Capital first letters and a random digit for sites that demand them",
		"Bits and average guessing time for the settings you chose",
		"All words have the same chance, and a word may come up twice",
	],
	howToUse: {
		name: "How to make a passphrase",
		steps: [
			{ name: "Choose the number of Words", text: "Leave it at 6, or raise it for backups and disk encryption." },
			{ name: "Set what goes Between the words", text: "Hyphen works nearly everywhere. Take Space if you will type it on a phone." },
			{ name: "Press New passphrase", text: "Take one of the first few and keep the words as they are." },
			{ name: "Copy it and learn it", text: "Write it on paper until you know it by heart, then destroy the paper or lock it away." },
		],
	},
	faqs: [
		{ question: "Is a passphrase better than a password?", answer: "At equal strength it is longer but much easier to remember and type. Six words are about as strong as 12 random characters of all types." },
		{ question: "Can an attacker use the same word list?", answer: "Yes, and the figures take that for granted. With six words there are 7,776 to the power of 6 combinations, about 2 × 10^23." },
		{ question: "Can I use words in my own language?", answer: "This page has the English list only. With dice and a list of 7,776 words in another language you reach the same strength." },
		{ question: "Is correct horse battery staple safe?", answer: "The method is good, that particular phrase is not. It comes from a well-known comic and is in every guessing program." },
		{ question: "Why did a word appear twice?", answer: "Every word is drawn from the full list again. Excluding repeats would make the result a tiny bit weaker, not stronger." },
	],
	seoDescription: "Make a passphrase from the EFF list of 7,776 words. Choose 3 to 20 words and the separator, and see how long it would take to guess it.",
};

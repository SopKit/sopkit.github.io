// Figures from tests/unit/password-generator.test.ts and the running page.
// Sources: NIST SP 800-63B-4 (length, no composition rules); OWASP Password Storage Cheat Sheet (bcrypt, 72 bytes).
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A random password of 16 characters is ready when the page opens. Copy it, press New password for another one, or change the length and the types of character first; every change gives a fresh password.

The generator picks from capital letters, small letters, ten digits and 26 symbols, 88 characters in all. It draws them with crypto.getRandomValues, the source browsers use for encryption keys, and in a way that gives each character exactly the same chance.

## Length does more than symbols

The line under the password shows its strength in bits, which is the logarithm of the number of passwords your settings allow. One more bit doubles the work of guessing. The time next to it assumes 10 billion guesses a second, the kind of speed an attacker reaches with a stolen list of badly stored passwords.

- 8 characters, all types: 50.6 bits, about a day
- 12 characters without symbols: 71.3 bits
- 12 characters, all types: 77.0 bits, about 250,000 years
- 16 characters, small letters only: 75.2 bits
- 16 characters, all types: 103.1 bits
- 20 characters, small letters only: 94.0 bits

So if a site refuses symbols, switch them off and add two characters. You end up stronger than before.

The words are our own limits: under 50 bits is Weak, under 70 Fair, under 100 Strong, and Very strong from there.

## Every type you switch on is in the password

Many sites demand at least one digit and one symbol. With 16 characters drawn freely from all 88, about one password in seven would have no digit. The generator throws such a draw away as a whole and starts again until each chosen type occurs. That costs about a quarter of a bit, and the figure on the page already includes it. Placing one digit at a fixed position, as some generators do, would give an attacker a hint.

## When a site rejects the password

Three causes are common. Some sites accept only a few symbols, often without quotes, spaces or angle brackets. Some have a maximum length, and a few cut the password off without telling you, so sign out and in again after changing it. Systems that store passwords with bcrypt use only the first 72 bytes, so there is nothing to gain beyond 72 characters.

Leave out look-alikes removes I, l, 1, the vertical bar, O, 0 and o. Use it when somebody has to read the password from paper or type it on a television. At 16 characters it lowers the strength from 103.1 to 101.1 bits, which does not matter.

## After you copy it

Save it in a password manager before you leave, because a reload replaces it and the page keeps no list. Give each account its own password: when one shop loses its data, the stolen password is tried at mail and bank accounts next. For the few passwords you must remember, such as the one for the manager itself, a passphrase of six random words is easier to type and still has 77 bits.`,
	features: [
		"4 to 128 characters, with a slider up to 64 and a number field for more",
		"Capital letters, small letters, digits and 26 symbols, each with its own switch",
		"Every type you switch on occurs at least once",
		"Strength in bits, counted from the passwords your settings really allow",
		"Option to leave out I, l, 1, |, O, 0 and o",
		"A new password after each change of a setting",
	],
	howToUse: {
		name: "How to make a password",
		steps: [
			{ name: "Set the length", text: "Move the Length slider or type a number. 16 is a good start." },
			{ name: "Pick the characters", text: "Switch Capital letters, Small letters, Digits and Symbols on or off to match the rules of the site." },
			{ name: "Take the password", text: "Press Copy, or New password until you like one. Pressing again does not make it weaker or stronger." },
			{ name: "Store it", text: "Paste it into the site and into your password manager before you close the tab." },
		],
	},
	faqs: [
		{ question: "How long should a password be?", answer: "NIST asks for at least 15 characters when the password is the only protection of an account. 16 random characters are plenty; beyond that you gain nothing in practice." },
		{ question: "Is a password from a website safe to use?", answer: "Only if it is made in your own browser. This one is: you can switch off your internet connection after the page has loaded and it goes on working." },
		{ question: "Should I change my passwords regularly?", answer: "No. NIST tells services not to demand it. Change one when it may have been stolen or when you used it in two places." },
		{ question: "Do I need symbols?", answer: "Not for strength, two more letters do the same. Many sites insist on them, so they are on by default." },
		{ question: "Can I get the last password back?", answer: "No. A new one replaces it, and nothing is written to disk. If you copied it, it is still on your clipboard." },
		{ question: "Why does the bar stop at Very strong?", answer: "From 100 bits on, no computer that exists could try even a tiny part of the possibilities, so finer steps would mean nothing." },
	],
	seoDescription: "Make a random password of 4 to 128 characters. Every type you choose is included, and you see the real strength in bits and the time to guess it.",
};

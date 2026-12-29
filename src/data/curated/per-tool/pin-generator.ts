// PIN statistics: https://datagenetics.com/blog/september32012/ (3.4 million four-digit PINs from leaked passwords).
// Counts of easy PINs from easyPins() in src/lib/security/random-values.ts, checked by tests/unit/pin-generator.test.ts.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Get a random PIN of 3 to 32 digits, one at a time or up to 500 in a list. PINs that thieves try first, such as 1234, 1111 and birth years, are left out unless you switch that off.

## Why not choose one yourself

In 2012 Nick Berry of DataGenetics counted 3.4 million four-digit codes from leaked data. 1234 alone made up 10.7 percent, 1111 another 6.0 and 0000 1.9. Someone who finds a card and tries just those three is right almost once in five times. With a random PIN the same three tries succeed 3 times in 9,680.

Dates are the second trap. A code from 1900 to 2099 looks private and is usually a birth or wedding year, which stands on the ID card in the same wallet.

## The 320 codes you will not get

With four digits, 320 of the 10,000 codes are dropped:

- one digit repeated, like 7777
- runs up or down, like 4567 and 3210, also across 9 and 0
- two digits repeated, like 1212
- 1900 to 2099
- 2580 and 0852, the middle column of the keypad

Longer PINs lose repeated and counting codes only: 1,110 of a million at six digits. Dates of six or eight digits, such as 150894, stay possible, because with a random draw they are no more likely than any other code. If you get your own birthday, press again.

Leaving out codes lowers the number of possibilities slightly, from 13.3 to 13.2 bits for four digits. It is still a good trade, since nobody starts guessing with 8306.

## A PIN needs a lock behind it

Ten thousand codes are nothing for a computer. A four-digit PIN protects a bank card because the machine keeps the card after three wrong tries. A phone slows down and may erase itself. Where nothing stops the guessing, for example on an encrypted ZIP file or a login without a limit, use a password.

Six digits instead of four make guessing a hundred times harder and cost you a second. For door locks that show wear on the keys, change the code from time to time: four shiny keys leave only 24 orders.

## Lists for staff, lockers and vouchers

Set How many to get one code per line, ready to paste into a table. Each code is drawn on its own, so two people can get the same one. Among 100 four-digit codes that happens in roughly four lists out of ten. For locks this is no problem. If the code alone must identify a person, use eight digits and check the column for duplicates.

Spreadsheets remove zeros at the front: 0427 turns into 427. Format the column as text before you paste.`,
	features: [
		"3 to 32 digits, up to 500 PINs at once",
		"Leaves out repeated, counting and year codes, on by default",
		"Zeros at the front are kept",
		"Shows how many different PINs your settings allow",
		"Chance of a hit within three tries, for up to 12 digits",
	],
	howToUse: {
		name: "How to get a random PIN",
		steps: [
			{ name: "Enter the Digits", text: "4 for most bank cards, 6 for phones and online banking, or what your lock accepts." },
			{ name: "Set How many", text: "Leave 1 for yourself. Enter a larger number for a list." },
			{ name: "Decide about easy PINs", text: "Leave out easy PINs such as 1234, 1111 and 1990 should stay on unless a device needs the full range." },
			{ name: "Press New PIN", text: "Copy the result, or download it as a text file if you made a list." },
		],
	},
	faqs: [
		{ question: "What is the safest four-digit PIN?", answer: "One that you did not choose. As soon as a certain code is called the safest, people use it and it stops being so." },
		{ question: "How do I remember a random PIN?", answer: "Look at the pattern your finger makes on the keypad, or turn the digits into a price or a time. Do not write it on the card." },
		{ question: "Is a six-digit PIN safe for a phone?", answer: "Yes, as long as the phone makes you wait after wrong tries. Watch out for people looking over your shoulder; that is how most codes are lost." },
		{ question: "Can two PINs in my list be the same?", answer: "Yes. Independent random codes repeat now and then, and more often the shorter they are. Remove duplicates in your spreadsheet if each must be unique." },
		{ question: "Can I use this for one-time codes sent by SMS?", answer: "For testing a form, yes. In a live system your server has to make the code itself, and it should not leave out the easy ones." },
	],
	seoDescription: "Random PINs of 3 to 32 digits, single or as a list of up to 500. Leaves out 1234, 1111, years and other codes that thieves try first.",
};

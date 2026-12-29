// Checked against src/lib/security/random-values.ts and tests/unit/random-string.test.ts.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page makes strings of random characters: 1 to 4,096 characters long, up to 500 at once, from letters, digits, symbols or a set of characters that you type in. The default is 24 letters and digits, which is 142.9 bits and enough for any token or test ID.

## Choosing the characters

- Letters and digits: 62 characters, fits nearly everywhere, including addresses and file names
- Letters, digits and symbols: 76, with ! @ # $ % ^ & * ( ) - _ + =
- Lowercase letters and digits: 36, for systems that ignore capitals, such as host names
- Capital letters and digits: 36, for coupon and booking codes
- Letters only: 52
- Digits only: 10

Anything you type into Or only these characters replaces that choice. Two uses come up often. For codes that people read aloud, enter a set without doubtful pairs, for example ACDEFGHJKLMNPQRTUVWXY34679. For DNA test data enter ACGT. A character entered twice counts once, so you cannot make one of them more frequent this way.

## How long must it be so that no two are equal?

This is the question behind most random IDs. The chance of a clash grows with the square of the number of strings. Take 8 letters and digits, which is 218 trillion possibilities:

- 10,000 strings: a clash is practically excluded
- 1 million strings: 0.23 percent
- 17 million strings: about one in two

With 12 characters you could make a billion strings and still have a chance of only one in several thousand. The list on this page is not checked for duplicates, so short codes for a lottery or a voucher campaign need a unique column in your database.

## Even chances for each character

Many scripts take a random byte, from 0 to 255, and calculate the remainder by 62. As 256 is not a multiple of 62, the first eight characters then turn up 25 percent more often than the others. That is not visible in a single string and shows clearly in a million. Here values that would cause this are thrown away and drawn again. The numbers come from the crypto interface of the browser, not from Math.random, whose results can be calculated from earlier ones.

## Things that go wrong afterwards

Digits only strings lose their leading zeros in Excel and turn into 1.23E+15 when they are long. Import them as text. In shell commands the symbols $, !, & and * have a meaning of their own; put the string in single quotes or stay with letters and digits. In an address, &, #, + and % must be encoded.

A random set of letters will spell a rude word now and then. For customers, take a set without vowels.

If you need a password that must contain each type of character, use the password generator: this page draws freely, so a short string can come out without any digit.`,
	features: [
		"Length from 1 to 4,096 characters and up to 500 strings, one per line",
		"Six ready sets, from digits to letters with symbols",
		"Your own set of characters, including accented letters or signs",
		"Same probability for every character, without the usual remainder error",
		"Bits per string, calculated from the set and the length",
		"Copy or download the list as text",
	],
	howToUse: {
		name: "How to make random strings",
		steps: [
			{ name: "Enter Length and How many", text: "24 and 1 are filled in. A list has one string in each line." },
			{ name: "Choose the Characters", text: "Pick a set, or type your own into Or only these characters." },
			{ name: "Press New random string", text: "The result also changes by itself when you edit a field." },
			{ name: "Check the strength", text: "For anything secret, stay above 128 bits: 22 letters and digits are enough." },
		],
	},
	faqs: [
		{ question: "Can I use the string as an API token?", answer: "Yes, 22 letters and digits or more have over 128 bits. Store only a hash of it in your database, so that a leak does not give away working tokens." },
		{ question: "Are the strings in a list all different?", answer: "Long ones are in practice. Short ones can repeat, because each is drawn independently of the others." },
		{ question: "How do I leave out 0, O, 1 and l?", answer: "Type the characters you want to keep into Or only these characters. There is no list of characters to exclude." },
		{ question: "Can I make the same string again?", answer: "No. There is no starting value to repeat. For test data that must be repeatable, use a generator with a seed in your own code." },
		{ question: "What does the number of bits tell me?", answer: "How many yes-or-no guesses the string is worth: length times the base-2 logarithm of the number of characters in the set." },
	],
	seoDescription: "Make random strings of 1 to 4,096 characters, up to 500 at once, from letters, digits, symbols or your own characters, with the strength in bits.",
};

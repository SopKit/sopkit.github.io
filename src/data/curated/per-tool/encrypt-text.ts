// Output opened by an independent Node script; format in src/lib/security/text-cipher.ts.
// PBKDF2 count: OWASP Password Storage Cheat Sheet (600,000 for HMAC-SHA256).
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Lock a message with a password and get a block of letters that you can send by mail or chat. Only someone with the same password can turn it back, on this page or with Decrypt Text.

It uses AES-256 in GCM mode, which hides the message and also notices changes to it. The page has no account and no copy of your text, and for the same reason nobody can help if the password is lost.

## An example

"Meet at 7" has 9 characters. Encrypted, it becomes a block of 72. Press Encrypt again and the block is a different one, although text and password are the same. That is intended: a fresh random value goes into each run, so nobody can see that you sent the same message twice.

The size gives away one thing, the approximate length of the message. If a plain yes or no is the secret, add some words.

## The password carries everything

An attacker who has the block can try passwords on their own machine for as long as they like. The page slows them down by running each password through 600,000 rounds of PBKDF2, the number OWASP currently recommends. That turns a millisecond into a noticeable moment, for you once and for them at every try. It does not save a password like "summer24". Five or six random words will do.

Send the password another way than the block: tell it on the phone if the block goes by mail. Both in the same chat is as good as no encryption, because whoever reads one reads the other. A hint such as "the name of our first cat" helps the attacker as much as your friend.

## Good uses, and better tools for others

It suits a PIN for a holiday flat, a recovery code in a shared document, or a note to yourself in a place that others can open. For daily conversations use a messenger with end-to-end encryption, which also changes its keys all the time. For passwords in a team, use a password manager with sharing. For files there is a page of its own.

## The format, for developers

The block is Base64. Decoded, it holds in this order:

- 1 byte: the version, now 2
- 16 bytes: the salt
- 12 bytes: the IV
- the encrypted text, followed by a tag of 16 bytes

The key is PBKDF2 with HMAC-SHA256, 600,000 rounds, 256 bits, from the password in UTF-8. Any language with a crypto library can read that in about ten lines, so your messages do not depend on this site.

Blocks from earlier versions of this page, a JSON text beginning with {"format", and from the former AES page can still be decrypted here.

## Watch out when copying

Take the whole block. Line breaks and spaces that a mail program inserts do no harm, a missing last character does. Some chat apps read certain characters as formatting; if decryption fails at the other end, send the block as a file or in a code field.`,
	features: [
		"AES-256-GCM with a random salt and IV for every message",
		"Key from your password through 600,000 rounds of PBKDF2-SHA256",
		"Result is one block of Base64 for mail, chat or notes",
		"Encrypt and Decrypt on the same page",
		"Documented format that you can open without this site",
		"Password field with a button to show what you typed",
	],
	howToUse: {
		name: "How to encrypt a message",
		steps: [
			{ name: "Write the message", text: "On the Encrypt tab, type or paste it into the upper field. All languages and emoji work." },
			{ name: "Enter a Password", text: "Use several random words. Show it once to be sure there is no typing mistake." },
			{ name: "Press Encrypt", text: "Copy the block that appears under Encrypted text." },
			{ name: "Send both separately", text: "The block may go over an open channel. Give the password by voice or in person." },
		],
	},
	faqs: [
		{ question: "How does the other person read it?", answer: "They open this page or Decrypt Text, paste the block, enter the password and press Decrypt. No account or program is needed." },
		{ question: "I forgot the password. Can you recover the text?", answer: "No. There is no second key and no copy. Trying variants of what you remember is the only way." },
		{ question: "Why is the result longer than my text?", answer: "Version, salt, IV and tag add 45 bytes, and Base64 makes everything a third longer." },
		{ question: "Is AES-256 safe?", answer: "No practical attack on it is known. In a system like this one, the password is always the weakest point." },
		{ question: "Can I encrypt without a password, with a key?", answer: "Not here. If you want to write to someone without agreeing on a password first, use a program with public keys, such as GPG or age." },
		{ question: "Does the page remember what I typed?", answer: "No. Message and password are only in the open tab. They are not stored, not sent, and not in the address of the page." },
	],
	seoDescription: "Encrypt a message with a password using AES-256-GCM and send the result by mail or chat. Runs in your browser, with an open, documented format.",
};

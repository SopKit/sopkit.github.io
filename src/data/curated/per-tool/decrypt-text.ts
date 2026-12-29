// Tested with blocks made by the page and by an independent Node script, in all three formats, with changed bytes and wrong passwords.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Someone sent you a block of letters made with Encrypt Text? Paste it here, enter the password you agreed on, and the message appears. Nothing is uploaded; the decryption happens on your device.

## Which blocks can be opened

Only text that was encrypted on SopKit. You recognise it by the first two characters:

- A and a small letter from g to v: the current format
- A and a letter from Q to Z or a to f: from the former AES page
- {"format":"SOPKIT-AES-GCM-1" …}: from older versions of Encrypt Text, copied with both curly brackets

You do not need to know which one it is, the page finds out by itself. If what you have begins with "SopKit" or some words of explanation, leave those out and paste the block alone.

## The two error messages

"This is not text encrypted on SopKit" means that the block has the wrong shape. Characters are missing at the beginning, there is other text around it, or it comes from another program.

"Could not decrypt" means that the shape is right and the check at the end failed. There are two reasons, and mathematics does not let the page tell them apart: a wrong password, or a block that is not exactly what the sender copied. Go through this list:

- Capitals count, and so does a space at the end of the password. Press the eye button to see what you typed
- Phones like to write the first letter as a capital
- Was the last character copied too? Compare the end of the block with the sender
- Did the sender perhaps encrypt it again with another password and send you the older block?

There is no result with only a few wrong letters. The method either returns the exact text or nothing, so whatever appears is what the sender wrote.

## Things that look similar

Many texts look like random letters and are something else. Knowing which saves a lot of time:

- Text that begins with U2FsdGVkX1: made with OpenSSL or CryptoJS. It needs openssl enc -d and the settings that were used
- -----BEGIN PGP MESSAGE-----: needs GPG and your private key
- Three parts with dots between them, the first beginning with eyJ: a JSON Web Token. That is readable without a password in the JWT decoder
- Exactly 32, 40 or 64 digits and letters from a to f: a hash, which cannot be turned back at all
- Any other text of letters, + and /: possibly just Base64, which is a spelling and no encryption

## How long guessing would take

If you forgot the password, only trying helps, and each try costs 600,000 rounds of calculation. A normal processor manages some dozens per second, a strong graphics card thousands. With a word and a two-digit number you still remember roughly, that may work with a small script. With a random password it will not.

Texts from the former AES page used 120,000 rounds, five times fewer. If such a block protects something important and the password is short, decrypt it and encrypt it again.

After reading, close the tab: the message stays on the screen until you do, and a copy may sit on your clipboard.`,
	features: [
		"Opens all formats that SopKit has ever written for text",
		"Ignores line breaks, spaces and invisible characters added on the way",
		"Says whether the block or the password is the problem, as far as that can be known",
		"Refuses changed text instead of showing something false",
		"Switch to Encrypt to write the answer",
		"Nothing is sent, neither the block nor the password",
	],
	howToUse: {
		name: "How to decrypt a message",
		steps: [
			{ name: "Paste the block", text: "Put it into Encrypted text on the Decrypt tab, from the first to the last character." },
			{ name: "Enter the Password", text: "Exactly as the sender wrote it, with capitals and spaces." },
			{ name: "Press Decrypt", text: "The message appears under Your text, where you can copy it." },
		],
	},
	faqs: [
		{ question: "Can I decrypt a text without the password?", answer: "No. There is no master password, and SopKit cannot open it either." },
		{ question: "Can it decrypt any AES text?", answer: "No. AES alone does not say how the key was made from the password or where the salt is. Programs differ in that, so a block has to be opened in the format it was written in." },
		{ question: "The password is certainly right. Why does it fail?", answer: "Then the block was changed. Ask the sender to send it again as a text file, because some chat apps remove or replace characters." },
		{ question: "Can I decrypt a message on my phone?", answer: "Yes, in every current browser. Turn off automatic capitals while you type the password." },
		{ question: "Can I use it offline?", answer: "Yes. Once the page is open, it needs no connection." },
	],
	seoDescription: "Open a message that was encrypted on SopKit: paste the block, enter the password, read the text. With help when decryption fails.",
};

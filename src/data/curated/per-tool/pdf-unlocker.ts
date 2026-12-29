import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page removes the password from a PDF when you already know it. Choose the file, type the password, press Unlock PDF, and you get a copy that opens without asking.

It is meant for your own statements, payslips and reports, where typing the same password every month is a nuisance. It does not crack, guess or recover passwords. If a file asks for one to open, only the exact password works here.

## Which kind of lock do you have?

Try to open the PDF in any reader and see what happens.

- It asks for a password before showing a page. The contents are encrypted, and you need that password. Type it in the box, with the same capital letters and spaces.
- It opens, but printing, copying or editing is greyed out. This is a permission limit. Leave the password box empty: a program that can open the file already has all it needs to save it without them.
- It opens and nothing is greyed out. There is no lock. The page says so, and the copy it offers has nothing removed.

Only lift a permission limit when you are entitled to: it is your document, or the owner has agreed. A technical limit that is easy to remove is still the author's stated wish, and copyright and contracts apply whatever the file allows.

## What we saw when testing it

We locked a five-page PDF with the password Tulip-93-harbor and tried three things. With the box empty, the page answered that the PDF asks for a password. With tulip-93-harbor, all in lower case, it said the password does not open the file. With the right capitals it saved protected-unlocked.pdf, which the program pdfinfo then listed as "Encrypted: no" with all five pages of text in place.

## Passwords that banks and employers use

Statements usually follow a pattern printed in the covering email, such as part of your name with your date of birth, or a customer number. When the password is refused, check these first:

- capital letters, since some patterns want part of your name in capitals and others in small letters
- the date format: 05031990 and 05-03-1990 are different passwords
- a space copied at the end when you pasted it
- an older statement that was locked with a previous phone number or address

If none of that helps, ask the sender for the password or for an unprotected copy.

## After unlocking

The new file is as open as any other document. Anyone who gets it can read it, so keep it out of shared folders, and delete it when you are done if the original was locked for a reason. Your locked original is not touched.

Text, images, links and page sizes stay as they were, because only the encryption is removed and the pages are not redrawn. A digital signature will stop validating, as the file has changed since it was signed.

## Not supported

Files locked to a certificate, and e-books or reports protected by a DRM system that needs its own reader, cannot be opened here. A damaged download gives a message that the file could not be read; fetch it again before you suspect the password.`,
	features: [
		"Removes an open password you know and saves a copy that opens freely",
		"Lifts print, copy and edit limits from a file that opens without a password",
		"Tells a missing password apart from a wrong one and from a damaged file",
		"Says when a PDF was never encrypted in the first place",
		"Leaves pages, text and images as they were instead of redrawing them",
		"Never tries passwords for you",
	],
	howToUse: {
		name: "How to remove a password you know",
		steps: [
			{ name: "Choose the locked PDF", text: "Drop it on the PDF file box." },
			{ name: "Enter the PDF password", text: "Type it exactly. Leave the box empty if the file opens without a password but blocks printing or copying." },
			{ name: "Press Unlock PDF", text: "A short line under the file name says what was removed." },
			{ name: "Download the copy", text: "It is saved with -unlocked added to the name, next to your untouched original." },
		],
	},
	faqs: [
		{ question: "Can I unlock a PDF without the password?", answer: "Not if the file asks for one to open. Its contents are encrypted with a key made from that password, and this page does not try to guess it." },
		{ question: "Is it legal to unlock a PDF?", answer: "It is generally fine for your own documents or with the owner's permission. Rules on removing protection from other people's work differ by country, so ask the owner when in doubt." },
		{ question: "Why did it work with an empty password box?", answer: "The file only had permission limits. Those do not hide the contents, so no secret is needed to open and re-save it." },
		{ question: "Does the owner password work as well?", answer: "Yes. Either the open password or the owner password unlocks the file." },
		{ question: "My bank statement password is refused. What now?", answer: "Look again at the pattern in the bank's email and check capitals and the date format. If the statement is old, it may use details you have since changed." },
		{ question: "Is my password sent to a server?", answer: "No. The decryption runs in this browser tab, and the password is gone when you reset or close the page." },
	],
	seoDescription: "Remove a PDF password you already know, or lift print and copy limits from your own file. It does not guess passwords, so locked files need the exact one.",
};

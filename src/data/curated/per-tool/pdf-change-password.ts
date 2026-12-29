import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `You have a PDF with a password and want another one: the old one was shared with too many people, it was sent in the same mail as the file, or it is simply your date of birth. Type the old password once, the new one once, and save a copy that opens only with the new one.

## The old password is needed

This page does not guess or break passwords. If you leave the box empty, it asks for the password. If you type a wrong one, it says that the password does not open the file, and reminds you that capital letters count. If you have lost the password, only the person who made the file can help.

## A test you can repeat

We took a file locked with "tulip" and changed the password to "daisy-42". The copy is named after the original with -password-changed at the end. Another PDF program refused to open it with the old word, opened it with the new one, and reported AES-256 as the encryption. That is the strongest kind the PDF format has.

Before the copy is offered, it is opened once with the new password. If that fails, you get a message and no file. The check has a reason: a PDF password can hold at most 127 bytes, and longer ones can produce a file that nobody can open again. Hindi letters take three bytes each, so 60 of them are already too many, and the page tells you so.

## The other fields

- Owner password: opens the settings of the file, so it lets you change the limits later. If you leave it empty, a long random one is set.
- Printing, copying and editing: what a reader should allow after the file is opened. Acrobat follows these settings, some other programs do not. Treat them as a request.

## Choose well, and note it down

A long password of a few ordinary words is hard to guess and easy to type on a phone. Send it by another way than the file, for example by phone. Nobody can recover it for you: it is not stored on this page or anywhere else. The old copy still opens with the old password, so delete it where you can.`,
	features: [
		"Replaces the open password of a PDF you can already open",
		"Uses AES-256 encryption",
		"Opens the new file once to be sure the password works",
		"Sets limits for printing, copying and editing",
		"Refuses passwords that are too long for the PDF format",
		"Says whether the old password was missing or wrong",
	],
	howToUse: {
		name: "How to change the password of a PDF",
		steps: [
			{ name: "Choose the file", text: "Drop the locked PDF on the page." },
			{ name: "Type both passwords", text: "Put the current one in Existing password and the new one in New open password." },
			{ name: "Set the limits", text: "Leave Printing, copying and editing as they are if you do not need any." },
			{ name: "Save", text: "Press Change password, download the copy, and open it once yourself." },
		],
	},
	faqs: [
		{ question: "What if I forgot the current password?", answer: "It cannot be changed without it. Ask whoever sent you the file for the password or for a copy without one." },
		{ question: "How do I remove the password instead?", answer: "Use the PDF unlocker. It takes the password you know and saves a copy without it." },
		{ question: "What happens with a PDF that has no password?", answer: "It gets the new one, and the report says that there was none before." },
		{ question: "Does my old password still work?", answer: "On the old file, yes. On the new copy, no." },
		{ question: "Which programs can open the new file?", answer: "All current readers, as AES-256 has been part of PDF for many years. Very old ones may refuse it." },
		{ question: "Are the passwords sent anywhere?", answer: "No. The encryption runs in your browser." },
	],
	seoDescription: "Replace the password of a PDF with a new one, using AES-256. You need the current password. The new copy is test-opened before you download it.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To password protect a PDF, choose the file, type a new open password and press Protect PDF. The copy you download is encrypted with AES-256, and nobody can read its pages without that password.

The encryption happens on your device, so neither the document nor the password is sent anywhere. That also means there is no account, no reset link and no back door. If you lose the password, the protected copy is lost with it, so keep the original or store the password in a password manager before you delete anything.

## What the result panel tells you

Before the download appears, the page opens the new file with the password you typed and checks that it asks for one without it. It then lists the encryption used, whether printing, copying and editing are allowed, and which owner password was set.

We ran a five-page PDF of 1,918 bytes with the password Tulip-93-harbor. The result was five-protected.pdf at 2,811 bytes. The separate program pdfinfo refused to open it without the password and, with it, reported "algorithm:AES-256". On a normal document the extra few hundred bytes are too small to notice.

## Open password and owner password

- New open password: needed to see the document at all. This is the one you give to the reader.
- Owner password: optional. It gives full rights over the file even when printing, copying or editing is switched off. If you leave it empty, a long random one is created and then thrown away.

Someone who opens the file with the open password is held to the print, copy and edit settings only by the program they use. Treat those switches as a polite request and the open password as the real lock.

## Choosing a password that holds

AES-256 is not the weak point; a short password is. Guessing programs can try passwords against a copied file for as long as they like, because a PDF cannot lock itself after five wrong tries. Four or five unrelated words, or 14 or more mixed characters, is a sensible minimum. Dates of birth, phone numbers and the PAN-and-birth-date pattern found on some tax documents are easy to guess for anyone who knows you.

Letters from any script work. A Hindi password, for example, locked and unlocked a test file correctly. Three things are refused with a message: an empty password, one that starts with - or @, and one longer than 127 bytes, which is the limit in the PDF format.

## Sending the file

Do not put the password in the same email as the PDF. Send it by phone, by text message or in person. File names and email subjects are not encrypted either, so a name like "salary-2025-Mehta.pdf" still says something.

## When it will not work

- A PDF that already has an open password must be unlocked first, or changed with the Change PDF Password tool.
- Readers from before Acrobat X may not support this encryption. The test file opened in pdf.js, the reader built into Firefox, and in Poppler, which many Linux viewers use. If the recipient has an unusual or very old program, send a harmless test file first.
- Protecting a digitally signed PDF rewrites the file, so its signature will no longer validate. Protect first, then sign.
- Protection covers the copy you download. Older copies in your email, cloud folder or recycle bin stay as readable as before.`,
	features: [
		"Encrypts with AES-256, the strongest encryption the PDF format defines",
		"Opens the new file with your password before offering it for download",
		"Separate open password and optional owner password",
		"Switches for copying and editing, and three printing levels",
		"Accepts passwords in Hindi and other scripts, up to 127 bytes",
		"Explains why a password is refused instead of making a file you cannot open",
	],
	howToUse: {
		name: "How to password protect a PDF",
		steps: [
			{ name: "Add the PDF", text: "Drop one file on the PDF file box or click it to browse." },
			{ name: "Type the New open password", text: "Enter the password readers will need. Save it somewhere safe now, because it cannot be recovered." },
			{ name: "Set the limits", text: "Leave Owner password empty unless you want to keep full rights with a second password. Choose Printing, Allow copying and Allow editing." },
			{ name: "Press Protect PDF", text: "Read the result lines to confirm the settings, then press Download." },
			{ name: "Try the copy", text: "Open the downloaded file once yourself before you send it." },
		],
	},
	faqs: [
		{ question: "What encryption does this use?", answer: "AES with a 256-bit key, as defined for PDF 2.0 and used by Acrobat X and later. The result panel states it for every file." },
		{ question: "I forgot the password. Can you get my PDF back?", answer: "No. The password is never sent to us or stored, and the file holds nothing that reveals it. Go back to the unprotected original." },
		{ question: "Is the password-protected PDF safe to email?", answer: "The contents are, if the password is long and travels by another route. Anyone who gets both the email and the password can open it." },
		{ question: "Why does the person I sent it to see no print option?", answer: "Printing was set to None or Low resolution. Make the copy again with Printing on Full, or give them the owner password if you set one." },
		{ question: "Can I protect several PDFs at once?", answer: "Not here; it takes one file at a time. You could merge them into one PDF first and protect that." },
		{ question: "How do I change or remove the password later?", answer: "Use Change PDF Password to replace it or PDF Unlocker to remove it. Both need the current password." },
	],
	seoDescription: "Lock a PDF with an open password and AES-256 encryption on your own device. The new file is test-opened first. A lost password cannot be recovered.",
};

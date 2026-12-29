import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Use this page to mark a PDF as "no printing", "no copying" or "no editing" while still letting everyone open it. Adobe's own programs obey these marks. Many other programs do not, so they discourage casual changes but do not stop a determined reader.

That second point decides whether this is the right tool for you. Permission limits are flags stored inside the file, and each PDF program chooses whether to follow them. The pages have to be readable for the file to open without a password, and anything that can read a page can also copy it.

## How we checked that

We restricted a five-page PDF here with every limit on. The program pdfinfo reported "print:no copy:no change:no addNotes:no algorithm:AES-256", so the flags were set as intended. Then we ran pdftotext, a common free text extractor, on the same file. Version 20.11 pulled out every word, with copying supposedly blocked. Our own PDF Unlocker also removes the limits without asking for a password.

## When it is still worth doing

- A form or price list that colleagues keep editing by accident. The limit makes them stop and ask.
- A proof marked for reading on screen, where Printing set to Low resolution discourages use as a final print.
- A policy that says distributed documents must have copying switched off, and the reader is known to be Acrobat.

When the contents are confidential, use an open password instead, because then the file cannot be read at all without it. When the worry is someone passing a changed version off as yours, a digital signature is the better answer: it does not prevent edits, but it shows that they happened.

## The settings

Printing has three levels. None switches off the print command in programs that follow the flags. Low resolution allows a print of reduced quality only. Full puts no limit on printing.

Allow copying covers selecting text and images. Allow editing covers changing pages, adding comments and filling in form fields, so leave it on for a form that people should complete. The page starts with everything off; switch on what readers need.

Owner password is the key to changing these settings later in Acrobat. If you leave it empty, a random one is used and not kept. That does not hurt you as long as you keep your unrestricted original, which this page never changes.

## Effects you may not expect

- A restricted file counts as encrypted, even though it opens freely. Upload portals that refuse encrypted PDFs will refuse this one, and the PDF/A archive format does not allow it.
- The separate flag that lets screen readers read the text aloud stays on, so switching copying off is not meant to shut out blind readers.
- An existing digital signature will no longer validate, because the file is rewritten.`,
	features: [
		"Sets print, copy and edit limits without an open password",
		"Three printing levels: Full, Low resolution and None",
		"Starts with every limit on, so you only switch on what readers need",
		"Optional owner password for changing the limits later",
		"Lists the limits that were written into the new file",
		"States plainly that some PDF programs ignore these limits",
	],
	howToUse: {
		name: "How to restrict a PDF",
		steps: [
			{ name: "Pick the PDF", text: "Drop the file on the PDF file box. Keep this original; it stays unrestricted." },
			{ name: "Decide what readers may do", text: "Set Printing, then switch on Allow copying or Allow editing if they are needed. Forms need editing on." },
			{ name: "Add an Owner password if you want one", text: "It lets you lift the limits in Acrobat. Without it, go back to your original to make changes." },
			{ name: "Press Restrict PDF and download", text: "Compare the lines in the result with what you wanted, then open the file in the reader your audience uses." },
		],
	},
	faqs: [
		{ question: "Does this really stop people from copying my PDF?", answer: "It stops them in programs that follow the flags, such as Acrobat. Others ignore them, and a screenshot or a phone camera always works." },
		{ question: "What is the difference between this and a password-protected PDF?", answer: "A restricted file opens for everyone and only asks programs to limit certain actions. A password-protected file cannot be read by anyone without the password." },
		{ question: "Can I block printing but allow copying?", answer: "Yes. Set Printing to None and switch on Allow copying; each limit is separate." },
		{ question: "Why can nobody fill in my form any more?", answer: "Editing was off, and that includes form fields. Make the copy again from your original with Allow editing on." },
		{ question: "How do I remove the limits again?", answer: "Use your unrestricted original, or run the file through PDF Unlocker with the password box empty." },
		{ question: "Will the limits work in Chrome or Preview?", answer: "It depends on the program and its version, so test it there. Do not rely on the limits for anything secret." },
	],
	seoDescription: "Switch off printing, copying or editing in a PDF that still opens without a password. Acrobat follows these limits; some other readers ignore them.",
};

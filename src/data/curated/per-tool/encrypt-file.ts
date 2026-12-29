// Tested with a 3-byte and a 240 MB file (round trip compared by SHA-256) and an independent Node script.
// Format in src/lib/security/file-cipher.ts. PBKDF2 count: OWASP Password Storage Cheat Sheet.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Choose a file, enter a password twice, and download a locked copy that is useless without the password. It works for every type of file up to 250 MB, and the file never leaves your computer.

The copy has the old name with .encrypted.json at the end, so tax-2026.pdf becomes tax-2026.pdf.encrypted.json. To open it, you or the receiver use Decrypt File on this site.

## Before you delete the original

Open the copy once in Decrypt File and look at the result. If the password had a typing mistake or the download broke off, you will notice while the original still exists. This is also why the password is asked for twice.

The original stays where it is. If the point is that nobody finds the file on this computer, delete it and empty the recycle bin. On SSDs a deleted file can sometimes still be recovered, so for a computer that might be stolen, the disk encryption of the system (BitLocker, FileVault) is the proper protection.

## What is hidden and what is not

The contents are encrypted with AES-256-GCM. The file name is not: it stands in the name of the copy and once more inside it. Rename the file before encrypting if the name itself tells too much, as in "dismissal-miller.docx". The size also remains visible, more or less.

If someone alters the copy, even in one byte or in the stored name, decryption stops with an error. You never get a damaged file that looks intact.

## Sizes and times

The copy is written as text and is therefore one third larger. A file of 240 MB became 320 MB and took 16 seconds on our test machine; opening it again took 8. The whole file has to fit into the memory of the tab, which is the reason for the limit. A phone with little memory may give up earlier.

For larger files, or a whole folder, use a program that works piece by piece. 7-Zip with AES-256 is free and also hides the names in the archive if you tick that option.

Several documents? Put them into one ZIP first, without a password, and encrypt that. The receiver then has one file and one password.

## Choosing the password

Whoever has the copy can try passwords without a limit. 600,000 rounds of PBKDF2 make each attempt slow, but a name with a year falls anyway. Take six random words, or 16 random characters, and store them in your password manager together with the name of the file. After five years nobody remembers what "the usual one" was.

If you send the copy by mail, tell the password on the phone.

## Is it the right tool?

- One document to a lawyer or tax adviser: yes
- A copy of important papers in a cloud folder: yes
- A backup of the whole computer: no, use backup software with encryption
- A PDF that the receiver should open directly: no, a PDF password is easier for them`,
	features: [
		"Any type of file up to 250 MB",
		"AES-256-GCM with a random salt and IV for each file",
		"Password asked twice to catch typing mistakes",
		"Notices every later change to the encrypted copy",
		"Restores the original name when you decrypt",
		"The file is read and encrypted on your device",
	],
	howToUse: {
		name: "How to encrypt a file with a password",
		steps: [
			{ name: "Choose the file", text: "Drop it on the page or click to browse. For several files, make a ZIP first." },
			{ name: "Enter Password and Repeat the password", text: "Both have to be the same, otherwise nothing is encrypted." },
			{ name: "Press Encrypt file", text: "Wait until the result appears. Large files take some seconds." },
			{ name: "Download and test", text: "Save the file ending in .encrypted.json and open it once in Decrypt File." },
		],
	},
	faqs: [
		{ question: "What happens if I forget the password?", answer: "The file is lost. There is no back door and no copy on a server, so keep the password in a password manager." },
		{ question: "Can the receiver open it without SopKit?", answer: "With a short script, yes. The file is JSON with salt, iv, metadata and ciphertext in Base64; the key comes from PBKDF2-SHA256 with 600,000 rounds, and the metadata text is the additional data of AES-GCM." },
		{ question: "Why does the encrypted file end in .json?", answer: "Because it is a small text file around the encrypted data. That gets through mail and cloud services that block unknown types. Opening it in an editor shows only letters." },
		{ question: "Is this safer than a ZIP password?", answer: "Than the old ZIP encryption, clearly: that one can be broken without the password. ZIP or 7z with AES-256 and a good password is as safe as this." },
		{ question: "Can I encrypt photos and videos?", answer: "Yes, up to the size limit. The type of the file makes no difference." },
		{ question: "Is the file uploaded for this?", answer: "No. You can switch off the connection once the page is open, and it still works." },
	],
	seoDescription: "Encrypt any file up to 250 MB with a password in your browser. AES-256-GCM, password check, original name restored, no upload.",
};

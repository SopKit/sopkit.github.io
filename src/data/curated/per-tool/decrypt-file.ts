// Tested with files made by Encrypt File (3 bytes to 240 MB) and by a Node script, with one changed byte and a wrong password.
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Open a file that was locked with Encrypt File: choose the file ending in .encrypted.json, enter the password, and download the original with its old name. The file and the password stay on your computer.

Files that were locked with earlier versions of that page open here as well.

## If it does not work

The page has two different answers, and they lead to different solutions.

"This file was not encrypted with Encrypt File, or it is damaged" is about the file. Perhaps you chose the wrong one, the download was cut off, or it was made with another program. Look at the size: the locked file must be about a third larger than the original. A file of a few kilobytes that should be a video was not downloaded completely.

"Could not decrypt" is about password or content. The file has the right build, but the seal does not fit. Usually the password is at fault:

- the keyboard was set to another language when it was typed, so y and z or @ and " changed places
- caps lock was on, once and not twice, or a phone made the first letter a capital
- a space came along when the password was copied from a mail
- the sender used a separate password for each file

If the password is right beyond doubt, the file has changed. An editor that opened and saved it is enough, since many add a line break or convert the text. Ask for the file again and have the sender put it into a ZIP, which carries it unchanged.

## All or nothing

You will never get half a document. The seal covers each byte and the stored file name, and it is tested before anything is offered for download. A file that comes out is therefore exactly the one that went in; in our test with 240 MB the SHA-256 checksum before and after was the same.

## Which other locked files need other programs

- .zip and .7z with a password: 7-Zip, Keka or the archive program of your system
- .pdf with a password: any PDF reader asks for it
- .docx and .xlsx: Word and Excel ask for it
- .gpg, .pgp or .asc: GPG with your key
- .enc: often made with openssl enc; you need the exact command that was used
- A disk full of files with a strange new ending and a demand for money: ransomware. No website can open those. The project No More Ransom, run by Europol and the Dutch police, collects free tools for some kinds

## Large files

Up to 250 MB of original size, which are 333 MB when locked, the page was built to work. Opening needs several times that in memory for a moment. If the tab of a phone closes, use a computer.

## Afterwards

The file you download is no longer protected. If you only wanted to read it, delete it again and keep the locked one. And be careful with files from strangers: encryption says nothing about whether a file is harmless, and a virus scanner in a mail system cannot look into a locked one.`,
	features: [
		"Opens files from all versions of Encrypt File",
		"Gives back the original file name",
		"Tests the seal before it offers a download",
		"Separate messages for a wrong file and a failed password",
		"Tested up to 240 MB",
		"Works without an upload or an account",
	],
	howToUse: {
		name: "How to decrypt a file",
		steps: [
			{ name: "Choose the encrypted file", text: "It usually ends in .encrypted.json." },
			{ name: "Enter the Password", text: "The one used for encrypting, letter by letter. Copying it is safer than typing." },
			{ name: "Press Decrypt file", text: "A second or two for small files, some more for large ones." },
			{ name: "Download the original", text: "It has the name it had before it was encrypted." },
		],
	},
	faqs: [
		{ question: "Can I open the file without the password?", answer: "No, and nobody else can. Trying likely variants of the password is the only thing left." },
		{ question: "Why does the file open as text in my editor?", answer: "Because the locked data is written as letters. Do not save it there, close the editor and choose the file on this page." },
		{ question: "Can I decrypt several files at once?", answer: "One at a time. If you have many, encrypt them as a single ZIP next time." },
		{ question: "I have encrypted text and no file. Where does that go?", answer: "Into Decrypt Text. The two pages use different fields, but the same method." },
		{ question: "Is the decrypted file stored on SopKit?", answer: "No. It is put together in the memory of your browser and only saved where you download it." },
	],
	seoDescription: "Open files locked with SopKit's Encrypt File: choose the .encrypted.json file, enter the password and get the original back. Runs on your device.",
};

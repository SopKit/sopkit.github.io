import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Open a ZIP file in the browser, look at what is inside and save all of it or only the files you need. Archives with a password work too, as long as they use the classic ZIP protection.

That helps on a computer where you may not install programs, on a phone, or when you want to look into an archive before it writes anything to your disk.

## Saving: a folder or single files

- "Save all to a folder" asks for a folder and unpacks into it with all subfolders. Chrome and Edge on a computer offer this. Files with the same name that are already in that folder are replaced, so choose an empty one.
- "Download all one by one" hands every file to the normal downloads of the browser. It works everywhere, but the subfolders are lost, and the browser asks once whether the page may save several files.

Tick files in the list to take only those. In a long list, type part of a name into "Find a file".

## File names that look like ô·û{î

Old ZIP programs wrote names in the code page of the computer, without saying which. A Japanese archive then shows ô·û{îΩé╠Äæù┐.txt instead of 日本語の資料.txt. For such archives a setting named "Language of the file names" appears; choosing Japanese (Shift JIS) put that very name right in our test. There are settings for Western, Chinese, Korean, Russian and Arabic names. Archives from current programs mark their names as Unicode and need nothing.

## What we tried it on

- An archive of 143 MB: the list appeared in about half a second, because only the table of contents at the end is read. Unpacking the large file took under two seconds on a desktop computer.
- One changed byte inside a packed file: that file is refused with a note that it is damaged. The others in the same archive can still be saved.
- An archive cut off in the middle, as after a broken download: the page says that the end is missing. The table of contents is stored there, so nothing can be listed.
- A crafted entry named ../evil.txt, which tries to land outside the chosen folder: it is shown and saved as evil.txt, and a note tells you how many paths were corrected.

## Passwords

The names in a protected ZIP are readable without the password; the contents are not. ZIP has two kinds of protection. The classic one, which nearly every program can write, opens here. Entries with AES encryption, the stronger choice in 7-Zip and WinRAR, do not, and the message names a program that can. A forgotten password cannot be recovered with this page.

## Other archives

RAR and 7z files are different formats. They are recognised and refused with a hint which program opens them. EPUB, DOCX, XLSX, PPTX, APK and JAR files, on the other hand, are ZIP archives with another ending, so you can look into those and take out the pictures of a Word file, for example.

## Also in this tool

The second tab, "Create a ZIP", packs files or a folder with one click. For a choice of compression, use the ZIP Creator.`,
	features: [
		"Lists files with folder, size and date before anything is unpacked",
		"Saves everything into a folder with its subfolders in Chrome and Edge",
		"Takes out single files or a selection, with a search for long lists",
		"Opens archives with classic ZIP passwords",
		"Repairs garbled Japanese, Chinese, Korean, Russian, Arabic and Western names",
		"Checks every file against the checksum in the archive",
		"Corrects paths that point outside the target folder",
	],
	howToUse: {
		name: "How to open a ZIP file online",
		steps: [
			{ name: "Drop the archive", text: "Use the box under Open a ZIP. The list appears without unpacking anything." },
			{ name: "Type the password if asked", text: "The box Password of the archive appears only for protected files." },
			{ name: "Tick what you want", text: "Leave everything unticked to take the whole archive." },
			{ name: "Save", text: "Choose Save all to a folder, Download all one by one, or the Download button beside a single file." },
		],
	},
	faqs: [
		{ question: "How do I open a ZIP file without WinZip?", answer: "Drop it here, or use your system: Windows, macOS, Android and iOS all open ordinary ZIP files without extra software." },
		{ question: "Can I open a password-protected ZIP?", answer: "Yes, with the password and if it uses the classic protection. For AES-encrypted archives use 7-Zip on Windows or Keka on a Mac." },
		{ question: "Why are the file names full of strange characters?", answer: "The archive does not say which alphabet its names use. Change Language of the file names until they read correctly." },
		{ question: "Can it open RAR or 7z files?", answer: "No, only ZIP and formats built on it, such as DOCX, EPUB and APK." },
		{ question: "Is there a size limit?", answer: "Not for reading the list or for saving to a folder. Single downloads from this page are limited to 2 GB." },
		{ question: "Can a ZIP contain a virus?", answer: "Yes. Looking at the list and saving files is harmless, running an unknown program from it is not. Let your virus scanner check what you save." },
	],
	seoDescription: "Open a ZIP in the browser, view the list and save all or single files. Handles passwords and garbled names; AES-encrypted ZIP, RAR and 7z do not open.",
};

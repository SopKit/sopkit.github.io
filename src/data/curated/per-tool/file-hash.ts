// Tested with "abc" and an empty file (FIPS 180-4 / 202 values), a 300 MB and a 2.5 GB file against sha256sum.
// SHA-1 collision of 2017: https://shattered.io/
import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Check whether a downloaded file is complete and unchanged: choose it, paste the checksum from the download page, and the first line of the result says MATCH or NO MATCH. Without a published value the page simply calculates the checksum, for SHA-256, SHA-512, SHA-384, SHA-1, MD5, SHA3-256 or SHA3-512.

The file is read in pieces, so its size is not limited by memory. A disc image of 2.5 GB took 36 seconds on our test machine.

## What you can paste

A single checksum is enough. Its length shows which method was used, so a 32-character value is checked as MD5 even if SHA-256 is selected. You can also paste a whole list such as SHA256SUMS or checksums.txt, in the form these commands write it:

- ba7816bf…f20015ad  setup.exe

The page then looks for the line with the name of your file. If you chose three files and the list has two of them, you get two results and a NOT CHECKED for the third. Browsers rename repeated downloads to "setup (1).exe"; paste only the checksum itself in that case.

Capitals and small letters make no difference.

## An example to try

Make a text file with the three letters abc and no line break. Its SHA-256 starts with ba7816bf 8f01cfea and ends with f20015ad, the test value in the American standard FIPS 180-4. If your editor adds a line break at the end, you get edeaaff3 instead: one invisible character is enough to change everything.

## What NO MATCH means

Usually the download broke off or the site has published a newer version while the checksum on the page is old. Compare the version numbers, download again, preferably with another connection, and check once more. If it still differs, do not open the file and tell the publisher.

## What MATCH does not mean

It proves that your copy is the one the checksum was made from. It does not prove that the publisher is honest. Someone who breaks into a website can replace the file and the checksum next to it in one go. The check is worth most when the two come from different places, for example the file from a mirror and the checksum from the project's own site. A signature, made with GPG or built into the installer, says who made the file; a checksum cannot.

MD5 and SHA-1 still find transmission errors. Against deliberate forgery they are no use: for both, two different files with the same value have been produced, for SHA-1 in 2017. If a site offers SHA-256 as well, use that.

## Without a browser

Every system has a command for this, which is handy on servers:

- Windows: certutil -hashfile setup.exe SHA256
- macOS: shasum -a 256 setup.dmg
- Linux: sha256sum -c SHA256SUMS

Checksums cover the content only. Renaming a file or changing its date does not affect them, while opening a document and saving it again usually does.`,
	features: [
		"Clear MATCH, NO MATCH or NOT CHECKED for every file",
		"Reads SHA256SUMS lists and finds the line for your file",
		"Recognises MD5, SHA-1, SHA-256, SHA-384 and SHA-512 by their length",
		"No size limit: files are read piece by piece",
		"Several files at once",
		"Result as a list in the format of sha256sum, to copy or download",
	],
	howToUse: {
		name: "How to verify a download",
		steps: [
			{ name: "Choose the files", text: "Drop them on the page or click to browse. They are read on your device." },
			{ name: "Paste the published checksum", text: "Copy it, or the whole list, from the download page into Published checksum to compare with. Leave it empty to only calculate." },
			{ name: "Select the Algorithm", text: "SHA-256 is set. It matters only for calculating and for SHA-3 checksums, which have the same lengths as SHA-2." },
			{ name: "Press Calculate checksum", text: "Read the first line: MATCH means your copy is intact." },
		],
	},
	faqs: [
		{ question: "Are my files uploaded?", answer: "No. The page reads them from your disk and calculates in the tab. You can disconnect from the internet after it has loaded." },
		{ question: "Which algorithm should I use for my own files?", answer: "SHA-256. Everybody can check it with tools that are already on their computer." },
		{ question: "Can two different files have the same SHA-256?", answer: "In theory, since there are more files than values. Nobody has ever found such a pair." },
		{ question: "Why does the checksum differ for two copies of the same document?", answer: "Word, PDF and image programs write the time of saving and other details into the file. The visible content is the same, the bytes are not." },
		{ question: "Does a matching checksum mean the file has no virus?", answer: "No. It means that you have what the publisher offers. A virus scanner answers the other question." },
		{ question: "How do I check a folder?", answer: "Use Choose a folder; every file gets its own line. A folder as such has no checksum." },
	],
	seoDescription: "Verify a download: paste the published checksum and get MATCH or NO MATCH. SHA-256, SHA-512, SHA-1, MD5 and SHA-3, for files of any size.",
};

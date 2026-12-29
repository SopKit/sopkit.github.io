import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Pack files or a whole folder into one ZIP archive in your browser. Folders keep their structure, names in any script stay readable, and the dates of the files are kept.

One archive is easier to send than thirty files, some upload forms accept only a single file, and text shrinks a lot on the way.

## How much smaller will it get?

It depends on what you put in. We packed four files of 414.1 KB together and got a ZIP of 201.7 KB, which is 51.3% smaller. Nearly all of that came from one uncompressed BMP picture. The JPEG photo beside it did not shrink at all.

- Text, CSV, logs, source code, BMP and TIFF: often to a small part of their size.
- Word, Excel and PowerPoint files (docx, xlsx, pptx): hardly, because they are ZIP archives inside.
- JPEG, MP3, MP4, HEIC and most PDFs: next to nothing.

So a ZIP will not get a folder of phone photos under an email limit. Reduce the pictures first.

## The Compression setting

- Normal: packs what can be packed and stores files that are compressed already as they are. That saves time without making the archive larger.
- Store: no packing at all. The fastest choice, for when you only need a single file.
- Maximum: tries harder on every file. It takes longer and gains a few percent at best.

## Folders, names and doubles

Choose a folder and its subfolders come along. Two files with the same path do not overwrite each other: the second gets (2) in its name. File names are written as UTF-8 and marked as such, so हिन्दी नोट्स.txt arrives with its name intact on current versions of Windows, macOS, Linux and Android. Empty files are kept. Empty folders are not, because a browser does not report them.

## Limits

An archive made here holds up to 4 GB and 65,535 files. The finished ZIP is built up in the browser's memory or temporary storage, so a phone may give up earlier than a computer.

There is no password option. For confidential files use Encrypt File, or a program such as 7-Zip that offers AES encryption for ZIP. An email with a ZIP full of programs or scripts is often blocked by the mail service, whatever the password.`,
	features: [
		"Packs files and complete folders with their structure",
		"Keeps file dates and names in every script",
		"Files that are compressed already are stored without wasting time",
		"Three levels: Store, Normal and Maximum",
		"Files with the same path are kept side by side",
		"Shows the size before and after",
	],
	howToUse: {
		name: "How to create a ZIP file",
		steps: [
			{ name: "Add files or a folder", text: "Drop them on the box, or click it to choose. You can add more in several goes." },
			{ name: "Type an Archive name", text: "The ending .zip is added if you leave it out." },
			{ name: "Pick the Compression", text: "Normal suits nearly everything." },
			{ name: "Press Create ZIP", text: "Compare the two sizes, then press Download." },
		],
	},
	faqs: [
		{ question: "Can I zip a folder without installing anything?", answer: "Yes, here or with your system. Windows has Compress to ZIP file in the right-click menu, and the Mac has Compress." },
		{ question: "Why is my ZIP as large as the files?", answer: "Photos, videos, music and Office files are compressed already. A ZIP then only bundles them." },
		{ question: "Can I add a password?", answer: "No. Use Encrypt File on this site, or 7-Zip if the receiver should open it as a normal ZIP." },
		{ question: "What is the largest ZIP I can make?", answer: "4 GB and 65,535 files. We tested a single file of 150 MB." },
		{ question: "Will the receiver need a special program?", answer: "No. Windows, macOS, Android and iOS open ZIP files on their own." },
	],
	seoDescription: "Zip files or a whole folder in the browser. Keeps folder structure, dates and non-English names. Up to 4 GB; there is no password option.",
};

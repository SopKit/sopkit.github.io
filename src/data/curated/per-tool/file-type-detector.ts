import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Find out what a file really is, even if its name has the wrong ending or none at all. The page reads the first bytes, where most formats leave a fixed mark, and compares the result with the name.

Typical cases are a download called "file" without an ending, a photo that no program wants to open, an attachment you do not trust, or data from an old disk.

## A photo that would not open

We renamed a PNG picture to renamed-png.jpg and dropped it here. The answer: "Name does not fit. The name says .jpg, but the content is a PNG image. Rename it to .png and it should open." The first bytes were 89 50 4E 47, which every PNG begins with. The browser itself, asked for the type, said image/jpeg, because it goes by the name alone.

The same thing happens with HEIC photos from an iPhone that were renamed to .jpg, and with WebP pictures saved from websites.

## What is recognised

- Pictures: PNG, JPEG, GIF, WebP, HEIC, AVIF, TIFF, BMP, PSD, SVG and icons.
- Sound and video: MP3, WAV, FLAC, M4A, Ogg, MP4, MOV, MKV, WebM, AVI and more.
- Documents: PDF, RTF, EPUB, and the Word, Excel and PowerPoint files of both generations. Files with macros are named as such.
- Archives and disc images: ZIP, RAR, 7z, GZIP, tar, ISO and DMG.
- Programs for Windows, Mac, Linux and Android.
- Fonts, databases, 3D models, certificates, calendars, subtitles, and plain text, JSON, XML and HTML.

Word, Excel, EPUB and Android files are all ZIP archives at their core. A look at the first bytes would call each of them "ZIP", so the page also reads the list of contents to tell them apart.

## Five possible verdicts

- Name fits: the content agrees with the ending.
- Name does not fit: they contradict each other, with a suggestion.
- No ending: you learn which one is missing.
- Unknown ending: the content is clear, the ending is not one the page knows.
- Not recognised: no known mark. Raw camera files of rare makes, encrypted data and private formats of single programs end up here.

## Is a suspicious file safe?

If a file named invoice.pdf turns out to be a Windows program, do not open it. The opposite conclusion does not hold: a real PDF or Word file can still carry something harmful. This page recognises formats and is not a virus scanner.

## Checking a download

Under "Details and first bytes" you find the MIME type, the exact size, the date, the first bytes in hexadecimal and a button for the SHA-256 checksum. Compare that with the value on the publisher's site to see whether a download arrived complete and unchanged.

## Limits

Plain text has no mark. CSV, program code and log files are therefore all reported as text that fits their ending, not as a certain kind of text. A file that was renamed is not converted by renaming it back; it only gets its right name.`,
	features: [
		"Recognises about 100 formats by their content",
		"Says whether the name fits and which ending is right",
		"Tells Word, Excel, EPUB, APK and plain ZIP files apart",
		"Points out Office files with macros and programs in disguise",
		"First bytes in hexadecimal, MIME type and SHA-256 checksum",
		"Checks many files or a folder at once, with a CSV list",
	],
	howToUse: {
		name: "How to identify an unknown file",
		steps: [
			{ name: "Drop one or more files", text: "Use the Files to check box, or Choose a folder for all files in it." },
			{ name: "Read the verdict", text: "The type stands in bold, and below it whether the name fits." },
			{ name: "Open Details and first bytes", text: "It shows the MIME type and usual endings. Press Calculate SHA-256 if you need the checksum." },
			{ name: "Rename the file", text: "Give it the suggested ending on your computer, then open it." },
		],
	},
	faqs: [
		{ question: "How do I find out the type of a file without an extension?", answer: "Drop it here. The verdict No ending comes with the ending that the content normally has." },
		{ question: "What are magic bytes?", answer: "The fixed values at the start of most file formats, also called a file signature. PDF files begin with %PDF, and ZIP files with the letters PK." },
		{ question: "Why does it say ZIP for my file?", answer: "It is a plain archive, or a program's own format built on ZIP that the page does not know. Try opening it with the ZIP Extractor." },
		{ question: "Can changing the extension damage a file?", answer: "No, the content stays the same. The computer may just pick the wrong program until you change it back." },
		{ question: "Does it detect viruses?", answer: "No. It can reveal a program that pretends to be a document, but it does not search for harmful code." },
		{ question: "What does Not recognised mean?", answer: "The file begins with no mark that the page knows. It can be a rare format, encrypted, or damaged at the start." },
	],
	seoDescription: "Identify a file by its first bytes and see if its extension is right. Knows about 100 formats, shows MIME type and SHA-256. Not a virus scanner.",
};

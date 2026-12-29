import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Choose two files and find out whether they are identical, byte for byte. If they are not, you see the position of the first difference, the two values found there, how many bytes differ and which file is longer.

It works for any type: pictures, programs, videos, databases, backups. Names and dates play no part.

## Answers from four pairs

- photo.png and renamed-png.jpg, 256,796 bytes each: identical. The ending does not matter.
- hello.txt and same-size.txt, 6 bytes each: different at offset 4 in line 1, the letter o against p.
- Two files of 150,000,000 bytes with one changed byte: found at offset 140,000,000. This took about one second on a desktop computer.
- A JPEG and a PNG of the same photo: different from the first byte on. 99.62% of the compared bytes disagree, although both show the same picture.

The last pair shows what the page is not for. It compares the data, not what the data looks like.

## When it is useful

- After copying to a USB stick or a server, to be sure that the copy is right.
- When two files have the same name and size, and you want to delete one of them.
- To see whether a program really changed a file on saving.
- To find out where a damaged download goes wrong.

## Reading the numbers

Offsets count from 0, so offset 4 is the fifth byte. The value is also given in hexadecimal, which is what the Hex Viewer and similar programs use. The line number appears only if the files look like text up to that point.

The share of differing bytes is measured position by position. If someone inserts one letter at the start of a text, everything after it moves by one place and nearly every byte counts as different. A high share therefore does not prove that two files have little in common.

If one file is only a continuation of the other, as with a log that kept growing or a copy that was cut short, the page says so: the first part is equal, and the longer file only has more at its end.

## Which tool for which question

- What changed between two texts: Text Compare shows added and removed lines.
- Two versions of a contract as PDF: Compare PDF Files marks the changed words.
- Two pictures side by side: Image Compare.
- Many files at once: Duplicate File Finder.
- One file against a checksum from a website: File Hash.

Two Word files with the same text are usually not identical as files, because the date of the last change and other details are stored inside.`,
	features: [
		"Yes or no answer: identical or different",
		"Offset and values of the first difference, with the line number for text",
		"Number and share of bytes that differ",
		"Recognises when one file only continues the other",
		"Large files are read in pieces of 8 MB",
	],
	howToUse: {
		name: "How to compare two files",
		steps: [
			{ name: "Choose the First file", text: "Any type will do." },
			{ name: "Choose the Second file", text: "The order only decides which value is named first." },
			{ name: "Press Compare files", text: "Large files show their progress." },
			{ name: "Read the result", text: "The first line gives the answer, and the lines below it say where and how much." },
		],
	},
	faqs: [
		{ question: "How can I check if two files are exactly the same?", answer: "Compare them here. The words identical, byte for byte, mean that not a single bit is different." },
		{ question: "Two files have the same size. Are they equal?", answer: "Not necessarily. A changed letter leaves the size as it was, so only the content can tell." },
		{ question: "Is a checksum better?", answer: "It is practical when the files are on two computers, since you only exchange a short code. With both at hand, a direct comparison also shows where they differ." },
		{ question: "Why are two copies of the same photo different?", answer: "Editing, resizing, sending through a messenger or a change to the hidden details such as the date alters the file." },
		{ question: "Can it compare whole folders?", answer: "Not here. The Duplicate File Finder accepts folders and shows which files occur in both." },
	],
	seoDescription: "Check whether two files are identical byte for byte. Shows the first difference, its offset and how many bytes differ. For text changes use a diff.",
};

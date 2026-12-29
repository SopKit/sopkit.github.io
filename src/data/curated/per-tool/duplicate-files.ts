import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Add files or a whole folder, and this page finds the ones that are exact copies of each other, whatever they are called. It compares the content, so IMG_2041.jpg and "beach (1).jpg" are matched if they are the same picture, and two different files that happen to share a name are not.

The result lists each group with its paths and says how much space you would get back by keeping one file of every group.

## A small test you can follow

We put in eight files. The answer was two groups:

- photo.png and renamed-png.jpg, 250.8 KB each: the same bytes under two names and two endings.
- hello.txt and hello-copy.dat, 6 bytes each.

A third file of exactly 6 bytes, with one letter changed, was correctly left out. Two empty files were listed separately, since all empty files are alike and deleting them frees nothing.

## How it compares

Files of different sizes cannot be equal, so sizes come first, and a file with a unique size is not even read. The rest is read in pieces of 8 MB, and for each piece a SHA-256 checksum is calculated. As soon as the checksums differ, the files are separated and the reading stops. Two files that agree to the end are the same for all practical purposes.

This makes large collections bearable. Three files of 150 MB, two of them equal and one with a single changed byte near the end, took 8 seconds.

## What it does not find

- Photos that look the same but were saved again, resized or edited. One changed pixel makes a different file.
- The same song as MP3 and as M4A.
- Pictures sent through a messenger, which are compressed again on the way.

For those you need a program that compares what the files look or sound like.

## Deleting the copies

The page cannot delete anything on your disk, and that is a good safety net: you decide in your file manager. The CSV file holds group, path, size and date of every copy and can serve as a checklist. Do not clean up inside system folders, program folders or a synchronised folder without looking twice. Programs often need the same file in several places, and a deletion in a cloud folder reaches all your devices.`,
	features: [
		"Finds equal files under different names, endings and folders",
		"Compares content by size and SHA-256, never by name",
		"Shows how much space the copies take",
		"Lists full paths when you choose a folder",
		"CSV list for working through the copies",
		"Reads large files in pieces, so they need not fit in memory",
	],
	howToUse: {
		name: "How to find duplicate files",
		steps: [
			{ name: "Choose files or a folder", text: "Choose a folder takes in all subfolders. You can add a second folder to compare the two." },
			{ name: "Press Find duplicates", text: "Progress is shown while files of equal size are read." },
			{ name: "Go through the groups", text: "The group that wastes the most space comes first." },
			{ name: "Clean up", text: "Download the CSV and delete the copies you do not need in your file manager." },
		],
	},
	faqs: [
		{ question: "Does it find duplicate photos?", answer: "Yes, if the files are identical. A resized, edited or newly saved version of the same photo counts as a different file." },
		{ question: "Does the file name matter?", answer: "No. Names are shown but not compared, so renamed copies are found and different files with equal names are kept apart." },
		{ question: "Can this page delete the duplicates for me?", answer: "No. A page can read the files you choose but not remove them. Use the list in your file manager." },
		{ question: "Can I compare two folders?", answer: "Yes. Add the first, then the second, and press Find duplicates. The paths begin with the name of the chosen folder." },
		{ question: "How many files can it handle?", answer: "There is no fixed limit. Time depends on how much data has files of equal size, because only those are read." },
	],
	seoDescription: "Find identical files by content, even with different names. Shows the groups and the wasted space; it cannot delete files or match edited photos.",
};

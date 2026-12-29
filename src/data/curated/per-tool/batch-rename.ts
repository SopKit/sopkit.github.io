import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Give many files new names in one step: a common name with numbers, a piece of text replaced, or a prefix added. You see every old and new name side by side before anything is made, and then download the renamed copies in a ZIP.

A web page cannot rename the files on your disk. The originals keep their names and stay where they are; unpack the ZIP and delete the originals yourself once you have checked the copies.

## Holiday photos as an example

The page opens with four example names, so you can try the settings without choosing files. With "holiday" as the new name, numbers at the end and three digits, the preview reads:

- IMG_2041.JPG becomes holiday-001.JPG
- IMG_2042.JPG becomes holiday-002.JPG
- IMG_2043 (1).JPG becomes holiday-003.JPG
- Harbour at night.png becomes holiday-004.png

Tick "Write endings in small letters" and .JPG turns into .jpg as well. The ending itself is never changed, because .jpg to .png in the name does not convert a picture.

## Why three digits

Without leading zeros a folder can sort 10 before 2. Two digits are enough for up to 99 files, three for up to 999. Numbers follow the order of the list, so sort the list first: the arrows beside each file move it up or down.

## Changing only part of the names

Leave New name empty and every file keeps its own. Then combine what you need; the settings are applied in this order:

- Find and Replace with: swaps a piece of text, with capital and small letters as typed. An empty replacement deletes it, which removes "IMG_" or " (1)".
- Letters: all small or all capitals.
- Add before and Add after: a project code or a date around the name.
- Numbers, at the start or the end.
- Spaces: kept, removed, or changed to - or _, which web servers handle better.

## Names that would cause trouble

Windows refuses < > : " / \\ | ? * and a few old device names such as CON or LPT1. These are changed, and a third column in the preview says why. If two files would get the same name, the second becomes "name (2)", also when they differ only in capitals, because Windows and macOS usually treat those as one name.

## When your computer does it better

For a simple series you may not need a page at all. In Windows, select the files, press F2 and type a name; you get "name (1)", "name (2)". In the Finder on a Mac, select them and choose Rename. Both work on the originals and need no copies, which matters with many gigabytes of video. Here all files together can have up to 4 GB.`,
	features: [
		"New common name with numbers, start value and leading zeros",
		"Find and replace, text before and after, capitals, spaces",
		"Preview of all old and new names",
		"Replaces characters that Windows refuses and resolves equal names",
		"Copies in a ZIP with their dates kept, originals untouched",
	],
	howToUse: {
		name: "How to rename many files at once",
		steps: [
			{ name: "Add the files", text: "Drop files or a folder in the Files box and put them in the order you want them numbered." },
			{ name: "Set the new names", text: "Type a New name, or leave it empty and use Find, Replace with, Add before and Add after." },
			{ name: "Check the Preview", text: "Every change is listed. A third column appears if a name had to be adjusted." },
			{ name: "Press Download renamed copies (ZIP)", text: "Unpack renamed-files.zip, look at the copies, and only then delete the originals." },
		],
	},
	faqs: [
		{ question: "Can a website rename files directly on my computer?", answer: "Not with files you drop on a page: it can read them but not change them. That is why you get renamed copies in a ZIP." },
		{ question: "Can I change the extension of many files?", answer: "Only between .JPG and .jpg style. A new ending does not convert the content, so a .png renamed to .jpg would confuse programs." },
		{ question: "How do I remove the same text from all names?", answer: "Leave New name empty, set Numbers to No numbers, type the text in Find and keep Replace with empty." },
		{ question: "In which order are files numbered?", answer: "In the order of the list, from top to bottom. Move files with the arrows before you download." },
		{ question: "Do the copies keep their date?", answer: "Yes, the date of the last change is stored in the ZIP. ZIP files keep it in steps of two seconds." },
		{ question: "What if two files end up with the same name?", answer: "The later one gets (2), (3) and so on, and the preview marks it. Nothing is overwritten." },
	],
	seoDescription: "Rename many files with numbers, find and replace, or a prefix, and see each new name first. You get copies in a ZIP; originals stay unchanged.",
};

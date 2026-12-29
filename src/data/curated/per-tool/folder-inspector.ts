import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Choose a folder to see how many files of each type it holds, how much space they take and which subfolders and files are the largest. Everything below the folder is included, and the full list can be saved as a CSV.

Windows Explorer and macOS Finder tell you the size of a folder but not what fills it. Three views answer that here.

## By type

Files are grouped by the ending of their name, with the number of files, the total size and the share. In the example folder, two videos make up 96.2% of 291.7 MB, while the five other files hardly matter. JPG and jpg are one group. Files such as README or .gitignore appear as (no extension). For backup.tar.gz only the last part, gz, counts. The content is not examined, so a picture renamed to .txt is listed as txt.

## By subfolder

Each folder on the first level is shown with everything inside it. To go deeper, choose that subfolder next. Files that lie directly in the chosen folder are summed up in a line of their own.

## Largest files

All files sorted by size, with their path and the date they were last changed. The first 50 are shown, and Download CSV writes every file with its exact size in bytes. This makes a simple inventory: save one before handing over a project or a drive, and another afterwards to compare.

## Picking or dropping

There is a small difference between the two ways in. The folder picker of the browser reports files only, so empty subfolders are not counted. If you drag the folder onto the page, they are. Items that cannot be opened because of missing permissions are skipped and counted.

After you pick a folder, Chrome and Edge ask whether you want to upload its files. The wording is meant for websites that do. Here the names, sizes and dates are read on your device and no file is sent; the contents are not even opened.

## Why sizes differ from your file manager

- Sizes use decimal units, where 1 MB is 1,000,000 bytes. macOS counts the same way. Windows divides by 1,048,576 and still writes MB, so it shows smaller figures.
- The size of the data is added up, not the space on the disk. Many tiny files occupy more than their sum.
- Hidden files count too if the browser passes them on, for example .git folders and .DS_Store. That is often the surprise in a project folder.

The page only looks. It cannot delete, move or rename anything. Very large folders, such as a whole home directory, can keep the browser busy for a while before anything appears.`,
	features: [
		"Counts files and adds up sizes for each file type",
		"Ranks the subfolders of the first level by total size",
		"Lists all files from largest to smallest with date and path",
		"Includes every nested folder, whatever its depth",
		"Finds empty files, and empty folders when you drag the folder in",
		"Exports each view as a CSV file with exact byte counts",
	],
	howToUse: {
		name: "How to see what is inside a folder",
		steps: [
			{ name: "Choose the folder", text: "Press Choose a folder or drop it here, or drag a folder from your file manager onto the box." },
			{ name: "Confirm the question", text: "If the browser asks about uploading files, agree. It then lets the page read names and sizes." },
			{ name: "Look at the views", text: "Switch between By type, By subfolder and Largest files." },
			{ name: "Save the list", text: "Press Download CSV to keep the table of the current view." },
		],
	},
	faqs: [
		{ question: "How do I count files by type in a folder?", answer: "Choose the folder and read By type. Each ending has its number of files and total size, across all subfolders." },
		{ question: "How do I get a list of all file names in a folder?", answer: "Open Largest files and press Download CSV. It contains the path, type, size and last change of every file, and a spreadsheet can sort it by name." },
		{ question: "Does it work on a phone?", answer: "Only in recent mobile browsers that can choose folders. On older ones the picker offers single files or nothing, so a computer is the safer choice." },
		{ question: "Can it find duplicate files?", answer: "No. Equal sizes in Largest files are a hint, but only comparing the contents proves that two files are the same." },
		{ question: "Why is a file listed under an odd type?", answer: "The type is whatever follows the last dot in the name. A file called notes.v2 is therefore listed as v2." },
	],
	seoDescription: "Choose a folder to count its files by type, see which subfolders and files take the most space, and save a list of every file as CSV.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `To Bates number a PDF, choose the file, set a prefix, a starting number and the minimum number of digits, and press Add Bates numbers. Every page gets its own label, such as ACME-000001. If you choose several files, the count runs on from the last page of one to the first page of the next, which is what makes a Bates set different from ordinary page numbers.

Lawyers, auditors and records teams use these labels so that everyone can point to the same page of a large set: "ACME-000412" means one page and no other.

## A set of two files

A 9-page contract and a 5-page bundle of mixed page sizes were numbered together with the prefix ACME-, six digits and the suffix -CONF. The result lists the ranges first:

- contract: ACME-000001-CONF to ACME-000009-CONF
- bundle: ACME-000010-CONF to ACME-000014-CONF
- Next free number: ACME-000015-CONF

Keep the last line. When more documents arrive next week, type 15 in Start at and the new set continues without a gap or a duplicate. The list can be copied into your production log.

## Choosing the parts of the label

- Prefix: usually the party or matter, ending in a hyphen or underscore so that the number stays readable.
- Minimum digits: zeros are added in front until the number has this many digits. With 6 you can label 999,999 pages and the file lists still sort in the right order. A longer number is never cut off.
- Suffix: optional, often a confidentiality mark.

## Getting the file order right

The numbers follow the order in which the files are listed under the drop area, and a file dialog normally hands them over by name. To force another order, add the files one after another, or start their names with 01, 02, 03. Check the order before you run the set, because a wrong order means numbering everything again.

## On the page

The label is printed 24 points (8.5 mm) from the edge, at the bottom right unless you choose another position. Pages that were scanned sideways and turned in a viewer are recognised, so the label still sits in the corner the reader sees and reads the right way up. It is placed on top of whatever is there. If your documents already have a footer in that corner, use another corner or a smaller font size.

## What it does not do

- The label is normal page text. It can be searched and selected, but it is not a seal: someone with a PDF editor could remove it.
- Each file stays a separate PDF. Merge the numbered copies afterwards if one file is wanted.
- Only Latin letters, digits and common punctuation can be used in the prefix and suffix.
- A password-protected or restricted PDF in the set stops the whole run before anything is numbered, and the message names the file.`,
	features: [
		"Numbers one PDF or a whole list of them in a single continuous sequence",
		"Prefix, suffix, starting number and 1 to 12 minimum digits",
		"Lists the first and last label of every file and the next free number",
		"Seven positions, with font size and color of your choice",
		"Puts the label in the visible corner of sideways and cropped pages",
		"Can number only some pages when a single file is chosen",
	],
	howToUse: {
		name: "How to add Bates numbers to PDF files",
		steps: [
			{ name: "Add the documents", text: "Under PDF files, in numbering order, choose one or more PDFs. Remove and add files until the list is in the order you want." },
			{ name: "Build the label", text: "Fill in Prefix, Suffix (optional), Start at and Minimum digits." },
			{ name: "Place it", text: "Choose the Position, Font size and Color. Bottom right in black is set for you." },
			{ name: "Number and save", text: "Press Add Bates numbers, copy the Number ranges for your records and download each file, or all of them as one ZIP." },
		],
	},
	faqs: [
		{ question: "What is a Bates number?", answer: "A label that is different on every page of a document set, made of a fixed prefix and a number that goes up by one per page. It lets people cite a page without naming the file and its page number." },
		{ question: "Can I continue numbering from an earlier set?", answer: "Yes. Type the next free number in Start at. The tool shows that number after every run." },
		{ question: "How many digits should I use?", answer: "Six is a common choice and covers 999,999 pages. All sets in one matter should use the same number of digits, or their labels will not sort together." },
		{ question: "Can I number only part of a document?", answer: "Yes, if you choose a single file. Type pages such as 3-20 in the Pages box; the first of them gets the starting number." },
		{ question: "Will the numbers cover text on the page?", answer: "They can, if there is already something in that corner. Look at a few pages of the result and pick another position if needed." },
		{ question: "Why is my file refused?", answer: "It is probably protected with a password or with editing restrictions. Make an unlocked copy with the PDF Unlocker and number that copy." },
	],
	seoDescription: "Add Bates numbers to one or several PDFs in one running sequence. Set prefix, digits, start and corner, and get a list of the ranges per file.",
};

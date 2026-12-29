import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Join several VCF files into one, and leave out contacts that occur twice. Many phones export each contact as a file of its own, and importing 300 files one by one is out of the question.

## Removing repeats

Keep all joins the files without any check. With Email, a contact is left out if one of its addresses has already appeared. With Phone, the numbers are compared without spaces and hyphens, so +91 98765 and +9198765 count as equal.

The first contact is kept as it is. A second one with the same number is dropped, also if it holds something the first one lacks, such as an email address. Put the better file first, and the better entries win.

98765 43210 and +91 98765 43210 are not recognised as the same number, since the tool does not know your country. Bring them into one form first if you have both.

## What stays

All details of a kept contact, photos and birthdays included, because the cards are taken over and not rebuilt from a table.

## Before the import

Export and save the address book that is on the phone now. Import merged contacts into an empty account, or delete the old ones. Google Contacts has a function of its own for this under Merge and fix, which also joins the details of two entries. If you use Google anyway, import the joined file there and let it finish the work.`,
	features: [
		"Any number of VCF files",
		"Finds repeats by email or phone",
		"Keeps photos and all other details",
		"Ignores spaces and hyphens in numbers",
		"One file for the import",
	],
	howToUse: {
		name: "How to merge VCF files",
		steps: [
			{ name: "Open the files", text: "Choose all of them at once, the best one first." },
			{ name: "Choose the check", text: "Keep all, Email or Phone." },
			{ name: "Run it", text: "Press Run vCard Merge." },
			{ name: "Import", text: "Save contacts.vcf and open it on your phone." },
		],
	},
	faqs: [
		{ question: "Are two entries of one person combined?", answer: "No. The first is kept, the later one is dropped." },
		{ question: "Does it work with files from different phones?", answer: "Yes, also with different versions of the format." },
		{ question: "In which order are the contacts?", answer: "In the order of the files." },
		{ question: "Can I check the result?", answer: "Turn it into a table with vCard to CSV and sort by name." },
	],
	seoDescription: "Merge VCF contact files into one and remove repeated contacts by email or phone number. Photos and other details stay. Works in your browser.",
};

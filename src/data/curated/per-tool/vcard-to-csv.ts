import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Open a VCF file with your contacts and turn it into a table. Each person gets a row with name, email, phone, company and note, ready for Excel or Google Sheets.

## What you can do with it

A contact export from a phone is one long file no human can read. As a table, you can sort it, find entries without a number, correct names in bulk and give the list to a colleague who uses another program.

## Which files work

vCard 3.0 and 4.0 as well as 2.1, the old version that some Android phones still write, with letters coded as =C3=85. Several files can be opened at once, and all contacts end up in one table.

- Several numbers or addresses stand in one cell with a semicolon between them: +47 123; +47 456
- Line breaks in a note are kept inside the cell
- Pictures, postal addresses and birthdays are not part of the table

## Opening the table in Excel

Do not double-click the file. Excel would read +919876543210 as a number and drop the plus sign, or show it as 9.19877E+11. Choose Data, From Text/CSV, and set the phone column to Text. Google Sheets has an option for this while importing: switch off the conversion of text to numbers.

## Privacy

An address book holds data of other people. Here, the file is read in your browser and is not sent anywhere. Keep the CSV as carefully as the phone it came from.`,
	features: [
		"vCard 2.1, 3.0 and 4.0",
		"Several files at once",
		"All numbers and addresses of a person",
		"Reads coded letters from older phones",
		"Result can be turned back into a VCF",
	],
	howToUse: {
		name: "How to convert VCF to CSV",
		steps: [
			{ name: "Export your contacts", text: "Android: Contacts, Fix and manage, Export. iPhone: Contacts, Lists, press a list, Export." },
			{ name: "Open the VCF", text: "One file or several." },
			{ name: "Run it", text: "Press Run vCard to CSV." },
			{ name: "Import the table", text: "Use the import function of your spreadsheet, with phone as text." },
		],
	},
	faqs: [
		{ question: "Why are letters such as é broken in Excel?", answer: "Excel did not recognise UTF-8. Choose it as the file origin during import." },
		{ question: "How many contacts can it take?", answer: "Some thousands are no problem." },
		{ question: "Can I edit the table and put it back on the phone?", answer: "Yes. Convert it with CSV to vCard and import the result. Delete the old entries first, or you will have each contact twice." },
		{ question: "Is the type of a number kept, such as home or work?", answer: "No. The numbers stand next to each other without it." },
	],
	seoDescription: "Convert VCF contact files to CSV for Excel and Google Sheets. Reads vCard 2.1, 3.0 and 4.0, several files at once, with all numbers and emails.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Turn a table of contacts into a VCF file that iPhone, Android, Outlook and Google Contacts can import. Hundreds of numbers from Excel are in your phone after one tap.

## Which columns are found

The tool looks at the names in the first row and knows the usual ones: Name, First Name, Last Name, Mobile, Phone, WhatsApp, Email, Company, Job Title and Notes. The exports of Google Contacts, with columns such as Phone 1 - Value, and of Outlook, with Mobile Phone and Business Phone, work as they are. Several phone numbers of one person are all taken over.

Columns that have no place, a city for example, are named in the summary, so you know what was left out. A row without a name gets the company, the email or the number as its name.

If there is one column for the full name, the last word is taken as the surname, because phones sort by it. Give two columns if that is wrong for your list.

## Before you export from Excel

- Phone numbers must be text. If Excel shows 9.19877E+11, the last digits are gone from the CSV. The tool stops at such a row and names it. Format the column as Text or as a number without decimals, and export again
- Write +91 or your country code in front. Without it, WhatsApp may not find the contact, and calls from abroad fail

## Importing

On Android, open the file with the Contacts app. On an iPhone, send it to yourself by mail or AirDrop, tap it and choose to add all contacts. Try it with two rows first. Deleting 500 wrong contacts one by one is no fun.`,
	features: [
		"Finds columns from Google, Outlook and Excel tables",
		"Several numbers and addresses per person",
		"Warns of phone numbers that Excel shortened",
		"Names the columns it did not use",
		"Special letters such as é and हिन्दी are kept",
	],
	howToUse: {
		name: "How to convert CSV to VCF",
		steps: [
			{ name: "Prepare the table", text: "One row for each person, column names on top." },
			{ name: "Load it", text: "Open the CSV or paste it, header included." },
			{ name: "Run it", text: "Press Run CSV to vCard and read the summary." },
			{ name: "Import the file", text: "Send contacts.vcf to your phone and open it." },
		],
	},
	faqs: [
		{ question: "Can I use an Excel file directly?", answer: "Save it as CSV UTF-8 first, or use the XLSX to CSV converter." },
		{ question: "Which vCard version is written?", answer: "3.0, which every phone in use can read." },
		{ question: "Are photos possible?", answer: "No. A CSV cannot hold pictures." },
		{ question: "How do I go from VCF to a table?", answer: "With the vCard to CSV converter." },
	],
	seoDescription: "Convert a CSV or Excel list of contacts to a VCF file for iPhone, Android and Google. Finds name, phone and email columns by themselves.",
};

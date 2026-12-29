import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Hide private columns of a CSV before you share it. Names, phone numbers or salaries are replaced by one fixed text, or by labels that let you still tell the people apart.

## Replace values or consistent labels

Replace values writes the same text, such as [redacted], into every cell. Use it when nobody needs the column.

Consistent labels gives each different value its own label: person 1, person 2 and person 1 again when the same name returns. You can still count how often somebody ordered or join two rows of one person, without seeing who it is. The numbers follow the order in the file.

Empty cells stay empty unless you change that. A gap can be a hint in itself, for example when only a few people have an entry under "illness". Fill those as well in such a case.

## This is not yet anonymous

Removing names is often not enough. A postcode, a date of birth and a sex together point to exactly one person in many cases. Under the GDPR, data with labels in place of names is pseudonymised and still counts as personal data, as long as somebody can work out who is meant. India's DPDP Act likewise covers data about a person who can be identified.

So look at the other columns too. Shorten postcodes, use the year in place of the birthday, and leave out free text, in which names turn up again and again.

The rest of the table is not changed. Check the result by searching it for a name you know.`,
	features: [
		"Any number of columns in one run",
		"One fixed text or a label for each different value",
		"Same value, same label",
		"Empty cells can stay empty or be filled",
		"Nothing is sent anywhere",
	],
	howToUse: {
		name: "How to redact columns in a CSV",
		steps: [
			{ name: "Add the table", text: "Open the CSV or paste its content." },
			{ name: "List the columns", text: "One name on each line, as in the header." },
			{ name: "Choose the way", text: "Replace values to hide everything, Consistent labels to keep people apart." },
			{ name: "Run and check", text: "Press Run CSV Column Redactor and search redacted.csv for a known name." },
		],
	},
	faqs: [
		{ question: "Can the labels be turned back into names?", answer: "Not from the result. With the original file, anyone can match them by row." },
		{ question: "Are labels the same in two files?", answer: "No. They are numbered anew in each run." },
		{ question: "Should I use a hash instead?", answer: "A hash of a phone number can be guessed by trying all numbers. A label cannot." },
		{ question: "Is the column name hidden too?", answer: "No. The header stays." },
	],
	seoDescription: "Redact columns of a CSV before sharing: replace names or phone numbers with one text or with consistent labels that keep people apart.",
};

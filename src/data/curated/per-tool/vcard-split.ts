import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Cut one VCF file with many contacts into single files, one for each person. The files get the names of the contacts, and you can send just the one you need.

## When single files are needed

- You want to give a colleague three contacts and not your whole address book
- A program or a car radio accepts only one contact per file
- One faulty entry stops the whole import. In single files, you find it, since all others go through
- Each employee should get a QR code or a download with his own card

## How the files are named

Number, then name: 1-Priya-Rao.vcf, 2-Lin-Chen.vcf. The number keeps the order of the original and prevents two people with the same name from overwriting each other. Signs that are not allowed in file names are replaced by a hyphen.

Nothing in the cards is changed. Photos, birthdays and addresses stay in them, and so does the version of the format. Think of that before you pass one on: a note about a customer goes with it.

## The way back

If you have many single files and want one, use the tool that merges them.

For a QR code, take a card without a photo. A picture makes the text so long that no camera can read the code. If the card still does not fit, remove the note and the second address as well.`,
	features: [
		"One file for each contact",
		"Files named after the person",
		"Several VCF files at once",
		"All details stay unchanged",
		"Download one by one or all together",
	],
	howToUse: {
		name: "How to split a VCF file",
		steps: [
			{ name: "Open the file", text: "The export from your phone or mail program." },
			{ name: "Run it", text: "Press Run vCard Split." },
			{ name: "Find the person", text: "The file names begin with the position and the name." },
			{ name: "Save", text: "Download a single card or all of them." },
		],
	},
	faqs: [
		{ question: "What does 1-contact.vcf mean?", answer: "The first card had no name." },
		{ question: "Can I split by groups or companies?", answer: "No. Turn the file into a table, filter it and convert the rest back." },
		{ question: "How do I send a card by WhatsApp?", answer: "Attach it as a document or share it as a contact from the phone." },
		{ question: "Is there a limit?", answer: "None by number. With some thousand contacts, the list of files gets long." },
	],
	seoDescription: "Split a VCF file into one file per contact, named after the person. All details stay unchanged. For sharing single contacts or finding a faulty one.",
};

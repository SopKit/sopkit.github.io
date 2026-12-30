import type { ManualToolContent } from "../../tool-manual-content";

// Written from EntityExtractorTool.tsx (email) and findEmails in src/lib/text/extract.ts. Results were read from the running page.
// Source: RFC 5321 section 4.5.3.1.1 (64 octets before the @), RFC 6531 (addresses in other scripts)
export const content: ManualToolContent = {
	whatItIs: `Paste any text that has e-mail addresses in it, and you get them as a clean list without repeats. It works for a long mail thread with everybody in copy, an exported contact list, a page's HTML or a document.

## What is taken and what is not

From this text

Asha Rao <Asha.Rao+work@Example.com>, asha.rao+work@example.com; mailto:info@example.co.in?subject=Hi राम@डाकघर.भारत jörg@müller.de icon@2x.png ann(at)example.com o'neil@example.ie, team@example.com.

the tool lists six addresses:

- asha.rao+work@example.com, found 2 times
- info@example.co.in
- राम@डाकघर.भारत
- jörg@müller.de
- o'neil@example.ie
- team@example.com

Capital letters are made small, because that is how the first two turn out to be one person. The subject behind mailto: is cut off, and so is the full stop at the end. icon@2x.png is a picture for sharp screens and not an address.

ann(at)example.com is missing on purpose. People write addresses like that so that programs do not collect them.

## Addresses in Hindi, Russian or Chinese

An address can use other scripts since 2012, and they are found here as long as the part before the @ keeps to one script. In languages without spaces between words, such as Chinese, a word directly in front of the address can be taken as part of it. Look at those entries once.

## Found does not mean working

The list shows what is written in the text. Whether a mailbox still exists is another matter, and a typing error such as gmial.com is copied faithfully. Sort A to Z to notice near-duplicates.

It also does not mean that you may write to them. In many countries advertising by e-mail needs the consent of the receiver, no matter where the address came from. Good uses are your own mailing lists, the participants of a meeting, or the contacts in a support ticket.

The CSV has a column with the domain of each address, so a spreadsheet can group people by company.`,
	features: [
		"Reads names in angle brackets, mailto: links and HTML",
		"Same address in capital and small letters counts once",
		"Addresses in Indian, Cyrillic, Chinese and other scripts",
		"Does not mistake picture names such as logo@2x.png for addresses",
		"Order as found, A to Z or by frequency",
		"One address per line, or CSV with domain and count",
	],
	howToUse: {
		name: "How to extract e-mail addresses from text",
		steps: [
			{ name: "Bring the text", text: "Paste it into Text to search, or open a TXT, CSV, HTML, EML or VCF file of up to 20 MB." },
			{ name: "Check the number", text: "The heading of the result says how many different addresses there are." },
			{ name: "Copy or save", text: "Copy list gives one address per line. Download .csv is for a spreadsheet." },
		],
	},
	faqs: [
		{ question: "How do I paste the list into the To field?", answer: "Most mail programs want commas between addresses, and Outlook wants semicolons. The comma separator tool turns the lines into such a row. Use Bcc if the people do not know each other." },
		{ question: "Does it collect addresses from websites?", answer: "No. It only reads the text you give it and never visits a page." },
		{ question: "Are the addresses sent to a server?", answer: "No. The search runs in your browser and nothing is stored after you close the page." },
		{ question: "Why is one address missing?", answer: "Check it for a space, a missing dot in the domain or a file ending such as .png. Quoted forms such as \"john smith\"@example.com are allowed by the standard but very rare, and are not read." },
		{ question: "Can I get only the addresses of one company?", answer: "Save the CSV and filter the details column, which holds the domain." },
	],
	seoDescription: "Paste a mail thread, contact list or HTML and get each e-mail address once. Capitals are ignored, Hindi addresses are found, picture names are left out.",
};

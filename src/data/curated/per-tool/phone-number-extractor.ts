import type { ManualToolContent } from "../../tool-manual-content";

// Written from EntityExtractorTool.tsx (phone) and findPhones in src/lib/text/extract.ts. Results were read from the running page.
// Sources: ITU-T E.164 (15 digits at most); the UK numbers are Ofcom's numbers for drama, the US ones 555-01xx.
export const content: ManualToolContent = {
	whatItIs: `The tool goes through a text and picks out what is written like a phone number, whatever the country. Each number stays as it was typed, with its digit count beside it, so a number with a missing digit is easy to spot.

## Styles it reads

- India: +91 98765 43210, 098765 43210, 022-2345 6789, (044) 2345 6789 and toll-free 1800-180-1551
- United States and Canada: (415) 555-0137, 415.555.0199, +1 212 555 0100 ext 12
- United Kingdom: 020 7946 0958, 07700 900123, +44 (0)20 7946 0958

Two numbers with a slash between them, as Indian visiting cards have them, are separated: 9876543210/9123456780 gives two entries.

## Numbers that are not phone numbers

A page of business text is full of digits. These are left out because of their shape: dates such as 2026-12-30, amounts with a currency sign, IP addresses, map coordinates, payment cards in groups of four, and Aadhaar numbers in the form 2345 6789 0123.

A plain run of digits is a harder case. An order number with ten digits looks exactly like an Indian mobile number without spaces, and no program can tell them apart by the digits alone. Set Shortest number to 10 digits to lose short codes, then read through what is left.

The opposite happens too. At the normal setting of 8 digits, a local number such as 555-0137 is skipped. Choose 7 digits to include it.

## Digits only

For an import into a phone or a CRM, turn on Digits only. +1 (415) 555-0137 becomes +14155550137, and +44 (0)20 7946 0958 becomes +442079460958: the zero in brackets is dialled only inside the UK, so it is dropped behind the country code.

A number without a country code stays without one. 9876543210 does not become +919876543210, because the text does not say which country it belongs to. Add the code in the spreadsheet if the whole list is from one country.

Numbers are compared by their digits. If one person is listed as +91 98765 43210 and +91-98765-43210, you get one entry with a count of 2. With and without +91 are two entries.`,
	features: [
		"Indian, American, British and international notation",
		"Keeps the writing of the source or gives digits only",
		"Digit count, country code and extension for each number",
		"Skips dates, prices, IP addresses, card and Aadhaar numbers",
		"Shortest length of 7, 8 or 10 digits",
		"Text list or CSV file",
	],
	howToUse: {
		name: "How to extract phone numbers from text",
		steps: [
			{ name: "Paste the text", text: "A chat export, a mail or a web page is fine. Text files can be opened too." },
			{ name: "Set the Shortest number", text: "10 digits for mobile numbers, 7 digits if local numbers matter." },
			{ name: "Look through the list", text: "Remove order numbers that slipped in. The digit count helps." },
			{ name: "Export", text: "Turn on Digits only for a program, then copy or download." },
		],
	},
	faqs: [
		{ question: "Does it check if a number exists?", answer: "No. It looks at the writing only. Whether a number is in service can be known by the phone network alone." },
		{ question: "Can I use it on a WhatsApp chat export?", answer: "Yes. Open the .txt file. Numbers of people who are not in your contacts appear in front of their messages, and each is listed once." },
		{ question: "How many digits can a phone number have?", answer: "At most 15 with the country code, by the international standard E.164. Longer runs are ignored." },
		{ question: "Why is the extension missing?", answer: "It is shown in the details when it follows directly, as in ext 12 or x12. After a comma it is not connected to the number." },
		{ question: "Does it read numbers in words or in Hindi digits?", answer: "No, only the digits 0 to 9." },
	],
	seoDescription: "Pull phone numbers out of a chat, mail or list. Reads Indian, US and UK styles, skips dates, cards and Aadhaar numbers, and can write digits only.",
};

import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Check an IBAN for typing mistakes before you send money. The tool looks at the length for the country, the form of the account number and the two check digits, and tells you which of them is wrong.

## How the check digits work

The two digits after the country code are computed from the rest. Move the first four characters to the end, replace letters by numbers, A = 10 to Z = 35, and divide by 97. The remainder must be 1. In this way, every single wrong digit is noticed, and nearly every pair of swapped ones.

GB82 WEST 1234 5698 7654 32 is right. With 33 at the end, the message says that the check digits do not fit.

## What a correct IBAN does not prove

It proves that the number is written properly. It does not say that the account exists or to whom it belongs. Fraud with changed bank details uses valid IBANs. If a supplier sends you a new one by mail, call him on a number you already have. In the euro area, banks have had to compare the name of the payee with the account since October 2025.

## Length by country

Germany has 22 characters, France 27, the Netherlands 18, the United Arab Emirates 23, Malta 31. A number that is too short was mostly cut off while copying.

India, the United States, Canada and Australia do not take part. For a transfer to India, you need the account number, the IFSC code and often the SWIFT code of the bank.`,
	features: [
		"More than 100 countries and territories",
		"Says whether length, form or check digits are wrong",
		"A whole list, one IBAN per line, with CSV",
		"Accepts spaces, hyphens and small letters",
		"The number never leaves your browser",
	],
	howToUse: {
		name: "How to check an IBAN",
		steps: [
			{ name: "Enter the IBAN", text: "With or without spaces, or a list with one per line." },
			{ name: "Run it", text: "Press Run IBAN Validator." },
			{ name: "Read the reason", text: "Missing characters and wrong check digits have different messages." },
			{ name: "Copy the printed form", text: "Groups of four are easier to compare." },
		],
	},
	faqs: [
		{ question: "Can it find the bank?", answer: "No. It checks the number and has no list of banks." },
		{ question: "What is the difference from BIC or SWIFT?", answer: "The IBAN names the account, the BIC names the bank." },
		{ question: "Is it safe to enter an IBAN here?", answer: "It is checked on your device and not sent. An IBAN alone does not allow anyone to take money out in most cases, yet it should not be made public." },
		{ question: "Is there an IBAN for India?", answer: "No. Indian banks do not issue one." },
	],
	seoDescription: "Check an IBAN or a whole list: length, form and check digits for more than 100 countries, with the reason if a number is wrong. Runs offline.",
};

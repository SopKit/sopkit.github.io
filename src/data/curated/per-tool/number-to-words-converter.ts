import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Type a figure and copy it in words, either as a plain number or as the amount line of a cheque. 123456.50 in rupees becomes "Rupees One Lakh Twenty-Three Thousand Four Hundred Fifty-Six and Fifty Paise Only". The same figure in US dollars becomes "One Hundred Twenty-Three Thousand Four Hundred Fifty-Six and 50/100 Dollars".

## Cheques and invoices

The Money or cheque tab gives three lines: the cheque wording, the amount as you would say it in a sentence, and the figure with its commas in place. The cheque wording follows the habits of the country.

- Indian, Pakistani and Nepalese rupees and Bangladeshi taka put the currency first and close with Only.
- US and Canadian dollars show the cents as a fraction of 100. A round amount gets 00/100, which leaves no gap for someone to fill in.
- Pounds, euros, dirhams, rand and the other dollars name both units and end with only.

American checks usually have the word Dollars printed at the end of the line already. Leave it off your copy in that case.

The words matter more than the figures. If the two disagree, Indian law (section 18 of the Negotiable Instruments Act) and US law (section 3-114 of the Uniform Commercial Code) both go by the words. A slip in the words is therefore the more expensive one.

## Lakh and crore, or million and billion

The two systems agree up to 99,999 and then part ways. 1234567 is written 12,34,567 and read as twelve lakh thirty-four thousand five hundred sixty-seven in India. Elsewhere it is 1,234,567, one million two hundred thirty-four thousand five hundred sixty-seven.

- 1 lakh = 100 thousand
- 10 lakh = 1 million
- 1 crore = 10 million
- 100 crore = 1 billion
- 1 lakh crore = 1 trillion

Counting system normally follows the currency. You can override it, for example to write a rupee amount for a reader abroad. The Plain number tab shows both systems at once.

## Spelling details

Numbers from twenty-one to ninety-nine take a hyphen. Whether to say "one hundred five" or "one hundred and five" depends on where you are: American English leaves the and out, British English keeps it. A tick box switches it on.

Decimals in a plain number are read digit by digit, so 3.14 is three point one four. In money they are cents or paise, and 5.5 means fifty of them.

## Limits

Up to 36 digits before the decimal point can be written out, which reaches the decillions. No digit is rounded: 9007199254740993, a number that many programs silently change to ...992, comes out right.

Money amounts with three or more decimals are refused, because the words have to match a sum that can be paid. Yen takes no decimals. The words are English only.`,
	features: [
		"Writes amounts in 14 currencies, with paise, cents, pence or fils",
		"Uses the 56/100 form for US and Canadian dollar cheques and Rupees ... Only for Indian ones",
		"Counts in lakh and crore or in million and billion",
		"Optional British and: one hundred and five",
		"Title Case, sentence case, lower case or capitals",
		"Exact for numbers up to 36 digits, and reads negatives and decimals",
	],
	howToUse: {
		name: "How to write a number or amount in words",
		steps: [
			{ name: "Choose the tab", text: "Money or cheque adds a currency. Plain number writes the figure on its own." },
			{ name: "Type the figure", text: "Commas and a sign such as ₹ or $ are ignored, so you can paste 1,23,456.50 as it stands." },
			{ name: "Set the currency and style", text: "Pick the Currency, and change Counting system or Letter case if the default does not suit you." },
			{ name: "Copy the line you need", text: "Cheque line is for the cheque itself, Plain amount for a contract or invoice." },
		],
	},
	faqs: [
		{ question: "How do I write 1,50,000 in words on a cheque?", answer: "Rupees One Lakh Fifty Thousand Only. Start at the left edge of the line and strike through any space left after Only." },
		{ question: "How do you write cents on a check?", answer: "As a fraction of 100 after the word and. $45.07 is Forty-Five and 07/100, and an even $45 is Forty-Five and 00/100." },
		{ question: "Is it lakh or lac?", answer: "Both spellings are seen on cheques and mean the same amount. This converter writes lakh." },
		{ question: "How many zeros are in a crore?", answer: "Seven. One crore is 1,00,00,000, which is ten million." },
		{ question: "What if the words and figures on a cheque do not match?", answer: "In India and the United States the amount in words is the one that counts. A bank may also return the cheque, so write a new one." },
		{ question: "Should there be an and in the number?", answer: "In British usage yes, after hundreds: two hundred and ten. American usage saves and for the cents on a check, which is why the box is off to begin with." },
	],
	seoDescription: "Write a number or money amount in words for cheques and invoices, in 14 currencies, counting in lakh and crore or in million and billion.",
};

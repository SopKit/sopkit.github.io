import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Convert an amount between 52 currencies with the latest published reference rate, or with a rate you type yourself. Rates are loaded only when you press Get the latest rates, and the day they belong to is printed under the answer.

## Where the rates come from

They come from Frankfurter, an open service at api.frankfurter.dev that collects reference rates from central banks and other official sources. They are daily figures, not the second-by-second prices banks trade at. At weekends and on holidays you may see the date of the last working day.

One press fetches one list: every currency against the euro. The page then does the sums on your device, so your amount and the two currencies are never sent. Frankfurter does see that a browser at your internet address asked for the list, as any website would. If you would rather not contact it, type a rate and leave the button alone.

A pair without the euro goes through it. On 29 December 2026 one euro was 1.0675 US dollars and 99.71 Indian rupees, so one dollar was 99.71 ÷ 1.0675 = 93.405 rupees. Reference rates carry about five digits. On a very large amount, the last digits of the result mean nothing.

## Why your bank gives you less

A reference rate is a midpoint. Banks, card companies and exchange counters sell above it and buy below it, and some add a fee as well. Put that difference into Bank or card markup to see what will really reach you. At a rate of 0.92, 100 dollars is 92.00 euros; with a markup of 3% it is 89.24.

To find the markup in an offer, divide the rate you were given by the reference rate. An offer of 0.89 against 0.92 is 0.967, so you are paying about 3.3%, whatever the sign says about no commission.

## Using your own rate

Type it in the box named after your pair, for instance 1 USD in EUR. It replaces the loaded rate until you clear it or change a currency. This is the right choice when you need the rate on an invoice, a customs form or a past card statement, because this page has no old rates. Tax offices often prescribe which rate to use, so check that before you file anything.

## Limits

- Currencies with an official rate that differs from the street rate will not match what you can really get.
- Results are shown with the decimals the currency uses: none for Japanese yen, three for Kuwaiti dinar.
- Without a connection the button fails with a message, and typing a rate still works.`,
	features: [
		"52 currencies, with a button to swap the two you picked",
		"Shows the date and the source of the rate next to the result",
		"Accepts your own rate for invoices, card statements or an exchange counter",
		"Takes a bank or card markup off, so you see the amount you would receive",
		"Gives the rate in both directions",
		"Sends no amount and no currency choice when it fetches rates",
	],
	howToUse: {
		name: "How to convert a currency",
		steps: [
			{ name: "Enter the amount", text: "Type it in Amount, then choose From and To." },
			{ name: "Get a rate", text: "Press Get the latest rates, or fill in Or type a rate if you were quoted one." },
			{ name: "Allow for the markup", text: "Enter the percentage your bank or card adds in Bank or card markup (%)." },
			{ name: "Check the date", text: "The line under the result names the source and the day of the rate." },
		],
	},
	faqs: [
		{ question: "Are these live exchange rates?", answer: "No. They are daily reference rates, dated on the page. The market moves all day, so a bank will quote something slightly different." },
		{ question: "Why is the rate at my bank worse?", answer: "Banks add a margin to the midpoint rate, and sometimes a fee. Enter it as a markup to compare the offer with the reference rate." },
		{ question: "Which rate do card companies use?", answer: "Visa and Mastercard set their own daily rates, and your card issuer may add a foreign transaction fee. Their websites have calculators for a given day." },
		{ question: "Can I look up an old exchange rate?", answer: "Not here. The page loads only the latest list. If you know the old rate, type it in and the sums work the same way." },
		{ question: "Should I pay in my own currency when abroad?", answer: "Usually not. If a card terminal offers to charge you in your home currency, the shop's provider sets the rate, and it often includes a markup." },
		{ question: "What happens to the amount I type?", answer: "It stays in your browser. The only request is for the full list of rates, and it does not contain your amount or your currencies." },
	],
	seoDescription: "Convert 52 currencies with dated daily reference rates from Frankfurter, or type the rate you were quoted. Add your bank's markup to see what you get.",
};

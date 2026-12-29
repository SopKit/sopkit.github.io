import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `A UPI ID is written as name@suffix, with one @ and no spaces. This page checks that pattern and can turn the ID into a payment link and a QR code. It cannot see whether the ID is registered or whose account is behind it. Only a UPI app can tell you that.

## What is checked

- There is exactly one @ sign
- Nothing in the ID is a space
- The part before the @ uses letters, digits, dots, hyphens or underscores
- The part after it is a short suffix of letters and digits, without a dot

The last point catches the most common mix-up. someone@example.com is an e-mail address, and the page says so. A bare ten-digit number is recognised as a phone number. Payment apps can find people by phone, but the number alone is not an ID.

Which characters are allowed before the @ differs a little between banks and apps. An ID can pass here and still be refused by the app that would have to create it.

## Is it the right person?

Type the ID into your UPI app and wait for the registered name to appear before you enter an amount. If the name is not the one you expect, stop. Two IDs that differ in a single letter are both perfectly formed and belong to different people.

Requests that ask you to scan a code or enter your PIN in order to receive money are a known trick. Receiving never needs a PIN.

## The payment link

Fill in a payee name, an amount and a note if you like. For test.shop@okbank, a payee called Test Shop, 250 rupees and the note Bill 12, the page writes

upi://pay?pa=test.shop@okbank&pn=Test%20Shop&am=250.00&cu=INR&tn=Bill%2012

These are the field names of the UPI linking specification: pa for the address, pn for the name, am for the amount, cu for the currency, which can only be INR, and tn for the note. On a phone the link opens an app that handles UPI. On a computer nothing will happen, which is what the QR code is for.

Without an amount the payer types it. That suits a counter or a donation box. With an amount the code is good for one bill. The name in the link is only a label that you wrote, and the payer's app shows the registered one.

A personal ID is meant for transfers between people. A shop that takes many payments should ask its bank or app for a merchant code, which has its own limits and records.`,
	features: [
		"Checks the four parts of the pattern and shows which one failed",
		"Recognises an e-mail address or a phone number entered by mistake",
		"Builds a payment link with optional name, amount and note",
		"Draws a QR code of that link on your device and saves it as PNG",
		"Refuses negative amounts and more than two decimals",
	],
	howToUse: {
		name: "How to check an ID and make a payment code",
		steps: [
			{ name: "Enter the UPI ID", text: "Type or paste it. The result says whether the format is correct." },
			{ name: "Fill in Payment link", text: "Add Payee name, Amount and Note if you want them in the link." },
			{ name: "Press Make QR code", text: "The code belongs to the link above it. Change a field and you have to make a new one." },
			{ name: "Test it", text: "Scan the code with your own phone and look at the name before you print it." },
		],
	},
	faqs: [
		{ question: "Can this page tell me who owns a UPI ID?", answer: "No. Only apps connected to UPI can ask for the registered name." },
		{ question: "Are capital letters a problem?", answer: "No. They are changed to small letters, and UPI treats both the same." },
		{ question: "Is it safe to share my UPI ID?", answer: "It lets people send you money and request it. It does not let anyone take money without your PIN, so be careful with requests and not with the ID itself." },
		{ question: "Why does the link do nothing on my laptop?", answer: "The upi:// address is opened by a payment app. Use a phone, or scan the QR code." },
		{ question: "Does the QR code expire?", answer: "No, it only holds the text of the link. It stops working if the ID is closed." },
		{ question: "Is what I type sent anywhere?", answer: "No. The check and the drawing of the code happen in your browser, and the ID is left out of the share link of this page." },
	],
	seoDescription: "Check the format of a UPI ID and make a payment link or QR code with name, amount and note. It checks the pattern only, not whether the ID exists.",
};

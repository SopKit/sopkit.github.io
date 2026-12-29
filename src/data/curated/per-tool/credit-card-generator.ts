import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Developers need card numbers that a payment form accepts but no bank will charge. This page lists the test numbers Stripe publishes for its test mode, and makes extra 16-digit numbers to check the rules of your own form. None of them can buy anything.

## Which one to use

For a test payment, take a number from the list. In test mode the provider recognises it and answers as if a payment had gone through. 4242 4242 4242 4242 stands for a successful Visa payment. Other providers have lists of their own, and a number from one is not accepted by another.

To test only your form, for instance the message for a mistyped card, use the made-up numbers. Right check digit gives one that passes the Luhn rule. Wrong check digit gives one your form should stop before anything is sent. Both start with 4000 00, as many of Stripe's own test numbers do, and are made on your device.

## What they are not

They come without a name, an expiry date or a security code, because a form test does not need a real-looking identity. They do not open free trials and they do not get past a check of a live card. Trying to pay, or to sign up for a paid service, with a number that is not yours is fraud, whether it was stolen or invented.

Never go the other way round and use a real card for testing. Test databases, logs and screenshots are rarely protected like live ones, and Stripe's agreement forbids testing in live mode with real card details.`,
	features: [
		"Nine published test numbers with their network and the length of the security code",
		"American Express with 15 digits and Mastercard's 2-series, which forms often forget",
		"Extra numbers with a right or a wrong check digit",
		"Copies the digits without spaces",
	],
	howToUse: {
		name: "How to test a payment form",
		steps: [
			{ name: "Switch to test mode", text: "Use the test keys of your payment provider." },
			{ name: "Copy a published number", text: "Press Copy next to the network you want to test." },
			{ name: "Try the error case", text: "Press Wrong check digit and make sure your form refuses the number." },
		],
	},
	faqs: [
		{ question: "Can I buy something with these numbers?", answer: "No. Shops ask a bank, and no bank has issued them for payment." },
		{ question: "Will they start a free trial?", answer: "No. Services check the card with the bank first, and entering an invented one is against the law in most places." },
		{ question: "Which expiry date and code go with a test card?", answer: "Stripe accepts any future date and any three digits in test mode, or four for American Express. Look at your own provider's documentation for others." },
		{ question: "Are the made-up numbers sent or stored?", answer: "No. They are made in your browser and are gone when you leave the page." },
	],
	seoDescription: "Card numbers for testing payment forms: the list Stripe publishes, plus made-up numbers with a right or wrong check digit. They cannot pay for anything.",
};

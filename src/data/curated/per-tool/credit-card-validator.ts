import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `This page checks one thing: whether the last digit of a card number fits the others by the Luhn rule. It is meant for people who build or test payment forms, so use published test numbers. Do not type your own card here or on any other site that offers to "validate" it. The check runs in your browser and nothing is sent, but the habit is what protects you.

## How the rule works

Start from the right and double every second digit. If a doubled digit is above 9, take 9 away. Add everything up. The number passes when the sum can be divided by 10.

4242 4242 4242 4242 is Visa's best-known test number. The doubled fours become 8 and the twos stay, so each pair adds 10 and the total is 80. Change the last digit to 1 and the sum is 79, and the page says that 2 would have been right.

The rule notices any single wrong digit and most swapped neighbours. It was made for typing mistakes, not for security.

## What a pass does not mean

- That the number was ever given to somebody
- That the card is active, has money on it or belongs to the person who sent it
- That a bank would accept a payment

One in ten random numbers passes. Only a payment provider, asked through its own checkout, can tell whether a card works. If you received a card number from a stranger and want to know whether it is "real", do not test it: using it would be fraud.

## Networks and lengths

The first digits show the network. The page knows Visa, Mastercard with its newer 2-series, American Express, Discover, Diners Club, JCB, UnionPay and RuPay. RuPay and Discover share the range that starts with 60 and 65, so they are named together. A length that is unusual for the network is pointed out as well.`,
	features: [
		"Checks the last digit by the Luhn rule and shows which digit would fit",
		"Names the network from the first digits",
		"Ignores spaces and dashes and points out letters or a wrong length",
		"Gives no verdict on an empty field",
		"Keeps the number out of the address bar and out of the share link",
	],
	howToUse: {
		name: "How to test a number",
		steps: [
			{ name: "Pick a test number", text: "Press Visa, American Express or Visa, wrong check digit, or paste one from your provider's list." },
			{ name: "Read the result", text: "Check digit is right or wrong, with the network and the number of digits." },
			{ name: "Clear the field", text: "Press Clear when you are done." },
		],
	},
	faqs: [
		{ question: "Should I check my own card here?", answer: "No. Your card works if a shop accepts it. There is no reason to type it into a checker." },
		{ question: "Does the page contact a bank?", answer: "No. It does one sum in your browser and cannot know whether a card exists." },
		{ question: "Why does an old number fail?", answer: "Nearly always because a digit was misread. Compare it in groups of four with the card or the documentation." },
		{ question: "Which numbers can I use for testing?", answer: "The ones your payment provider publishes, such as 4242 4242 4242 4242 in Stripe's test mode." },
		{ question: "Do security codes and expiry dates get checked?", answer: "No. Never give them to a page like this." },
	],
	seoDescription: "Check a test card number with the Luhn rule while you build a payment form. It shows the network and the fitting digit, never whether a card exists.",
};

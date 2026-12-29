import type { ManualToolContent } from "../../tool-manual-content";

// Written from PiiScrubber.tsx and src/lib/privacy/pii.ts.
export const content: ManualToolContent = {
	whatItIs: `Paste a text and this page replaces the personal data in it with placeholders such as [EMAIL_1] or [PHONE_1]. The cleaned version appears while you type, ready for a chatbot, a bug report or a public forum. Your text stays in this browser tab.

## What it can find

Everything on the list has a shape that a program can test:

- email addresses, also with a plus sign or dots in front of the @
- phone numbers of 10 digits or more, and any number that starts with + and a country code
- payment cards, accepted only if the Luhn check digit is right
- IBAN account numbers and Aadhaar numbers, each with its own check digit
- Indian PAN, US Social Security numbers, IPv4 and IPv6 addresses
- keys and tokens from OpenAI, GitHub, AWS, Google, Slack and Stripe, JWTs and private key blocks

The check digits matter. A 16-digit order number usually fails the Luhn test, so it is left alone and your text still makes sense.

## What it cannot find

Names, street addresses, job titles and medical details look like any other words. Type the names yourself in the second box, separated by commas, and every spelling with capital or small letters is replaced. Then read the result once. "The headmaster of the only school in the village" points at one person without any name in it.

## An example you can load

The sample is a customer message with a name, a phone number, an email address, a card number and a PAN. With Priya Kapoor in the names box, the first lines become:

"Hi, this is [NAME_1]. My order 48213 did not arrive. Please call me on [PHONE_1] or write to [EMAIL_1]."

Six values are replaced. The name occurs twice and gets the same placeholder both times. The order number stays, because five digits alone say nothing about a person. If five and six digit numbers are sensitive in your case, switch on Postcodes.

## Using it with a chatbot

Numbered placeholders keep a conversation readable: the model can tell person 1 from person 2. Copy the cleaned text into the chat. When the answer comes back with [NAME_1] in it, paste it under "Put the originals back" and the real values return. The list that connects numbers and originals exists only in the open page, so do this before you close or reload it.

For a document that nobody should be able to turn back, choose [REDACTED] or black blocks. Then all values look alike and the page keeps no list.

Replacing names with codes is called pseudonymisation. Under the GDPR the result is still personal data for whoever holds the list, so this does not free a company from its duties.`,
	features: [
		"Finds nine kinds of identifiers, plus API keys of six providers",
		"Tests card, IBAN and Aadhaar check digits, which keeps order numbers out",
		"Box for names and other words that no program can recognise",
		"Same value, same number, so the cleaned text stays readable",
		"Puts the originals back into an answer that uses the placeholders",
		"Switch for every type, plus [REDACTED] and black blocks as masks",
	],
	howToUse: {
		name: "How to remove personal data from a text",
		steps: [
			{ name: "Paste the text", text: "Put it into Your text. Load example shows a filled-in sample." },
			{ name: "List the names", text: "Type people, companies and places under Names and other words to hide." },
			{ name: "Choose the mask", text: "Under Placeholder, take numbered ones for a chatbot or [REDACTED] for publishing." },
			{ name: "Read and copy", text: "Check Cleaned text for details the program cannot know, then press Copy or Download." },
		],
	},
	faqs: [
		{ question: "Is my text uploaded for the check?", answer: "No. The search runs as JavaScript in the page, and there is no request with your text in it." },
		{ question: "Why did it leave a name in the text?", answer: "Because it does not guess names. Add the name to the second box, and add the first name alone too if it is used without the surname." },
		{ question: "Why was my card number not replaced?", answer: "The number probably has a typing error. Only numbers that pass the Luhn check are treated as cards." },
		{ question: "Does it work for PDF or Word files?", answer: "It takes plain text only. Copy the text out of the document, or black out areas directly in the PDF with a redaction tool." },
		{ question: "Can I undo [REDACTED]?", answer: "Not from the cleaned text, because every value became the same word. Keep the original somewhere safe if you may need it." },
		{ question: "Does it find passwords?", answer: "Only keys with a known format, such as those that begin with ghp_ or AKIA. Add an ordinary password to the box for names and words." },
	],
	seoDescription: "Replace emails, phone numbers, cards, PAN, Aadhaar and API keys in a text with placeholders, then put the originals back. Names must be listed by you.",
};

import type { ManualToolContent } from "../../tool-manual-content";

// Line endings and escaping: RFC 2426 (vCard 3.0).
export const content: ManualToolContent = {
	whatItIs: `Fill in a name and a phone number and this page puts them in a QR code that opens as a new contact on the phone that scans it. The person taps Save, and nobody has to spell an email address aloud. No profile page and no app sit behind the code: the whole card is stored in the squares.

## Each extra field has a price

Everything you add makes the pattern finer. Measured on this page at strength M:

- a first name and a phone number: 37 by 37 squares
- the same plus last name, email, job title, company, website and address: 65 by 65 squares

On the back of an 85 by 55 mm business card you have perhaps 30 mm for the code. With its border, the short version gets squares of about 0.67 mm and the full one about 0.41 mm. Both can scan, but the second needs clean printing and good light. Leave out what is printed next to the code anyway. For most people that is the postal address.

## The text inside

The code holds a vCard, version 3.0, the format that address books on phones and computers exchange. A line for a company named Iyer & Shah, Architects is written as ORG:Iyer & Shah\\, Architects, because a bare comma or semicolon would split the name into two parts. The page adds those backslashes to names, titles, companies and addresses, ends each line the way the format asks, and leaves web addresses alone so that they still open. An address typed without https:// gets it.

You can read the result under the picture, in the box called Check before you print. A second decoder has already compared it with what you typed.

## Where such a code earns its place

A name badge, an email signature, the last slide of a talk, a shop door for calls after closing time, a tag on a suitcase. For a talk, let it fill most of the slide and leave it up while you take questions.

It is fixed once printed. If your number may change next year, a code with a link to your own contact page ages better, since you can edit the page.

## Think before you publish it

A contact code on a poster hands your number to everybody who passes. Use a work line for that, and keep the private mobile number for codes that you show on your own screen.`,
	features: [
		"Name, phone, email, job title, organization, website and address",
		"Empty fields are left out of the card and make the code smaller",
		"Commas, semicolons and backslashes escaped as vCard 3.0 asks",
		"The finished card is shown as text and checked by a second decoder",
		"PNG or SVG up to 4,096 pixels in your colours",
	],
	howToUse: {
		name: "How to put contact details in a QR code",
		steps: [
			{ name: "Replace the sample name and phone", text: "First name and Phone start with an example. Write the phone number with its country code, such as +91." },
			{ name: "Add only what helps", text: "Last name, Email, Job title, Organization, Website and Address may stay empty." },
			{ name: "Look at the text", text: "The box Check before you print shows every line that the phone will receive." },
			{ name: "Scan and save", text: "Try it with your own phone first, then press Download." },
		],
	},
	faqs: [
		{ question: "Does scanning save the contact by itself?", answer: "No. The phone shows the details and asks. The person decides whether to add you." },
		{ question: "What is the difference to a digital business card app?", answer: "Such an app stores your details on a server and the code is a link to them. Here the details are in the code, so it works without a connection but cannot be edited or counted." },
		{ question: "Can I add a photo or a logo to the contact?", answer: "No. A QR code holds less than 3,000 characters, and even a small portrait needs more than that." },
		{ question: "Why should I write +91 or +44 before the number?", answer: "Without the country code the number works only for people in your own country. The card is saved exactly as you type it." },
		{ question: "Can it hold two phone numbers?", answer: "This form has one. Choose the number you answer, or put a link to a page with all of them in Website." },
		{ question: "Are my details stored?", answer: "No. The page builds the picture on your device and keeps nothing after you close it." },
	],
	seoDescription: "Put your name, phone, email and company in a QR code that opens as a contact when scanned. See how each extra field makes the pattern finer.",
};

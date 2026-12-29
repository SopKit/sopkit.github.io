import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `Take a phone number apart: country, type, and the forms for calling at home, for calling from abroad and for storing in a database. Several numbers can be checked at once.

## The forms

+91 98765 43210 gives

- e164: +919876543210. This is the form for databases, SMS services and the link tel:
- international: +91 98765 43210, for a business card
- national: 098765 43210, as it is dialled in the country
- type: MOBILE, FIXED_LINE, TOLL_FREE and others. In the United States, mobile and landline cannot be told apart, so you see FIXED_LINE_OR_MOBILE

An extension such as ext. 5 is shown on its own.

## Numbers without a country code

98765 43210 is a valid mobile number in India and something else in another country. Set the default country code to IN, GB, US or whichever applies. Two letters are needed, not the number 91. If a number starts with +, the setting is ignored.

## possible and valid

possible looks only at the number of digits. valid checks the ranges the country has given out. A number can be possible and still not valid, when it begins with digits nobody has been assigned.

valid does not mean that somebody answers. The number may be switched off. Only a call or a code by SMS shows that. Rules also change, so do not refuse a customer because of valid: false. Ask him to look again.

The rules come from Google's libphonenumber, which Android uses as well.`,
	features: [
		"E.164, international and national form",
		"Tells mobile from landline where possible",
		"Several numbers, one per line",
		"Extensions are recognised",
		"Nothing is sent, nobody is called",
	],
	howToUse: {
		name: "How to check a phone number",
		steps: [
			{ name: "Enter the number", text: "One on each line, with + and the country code if you have it." },
			{ name: "Set the country", text: "Two letters, used for numbers without +." },
			{ name: "Run it", text: "Press Run Phone Number Parser." },
			{ name: "Copy e164", text: "Store this form in your database." },
		],
	},
	faqs: [
		{ question: "Can it find the owner or the place?", answer: "No. It knows only the numbering rules." },
		{ question: "Does it show the network, such as Jio or Airtel?", answer: "No. Numbers can be moved to another network, so the digits do not tell." },
		{ question: "What is E.164?", answer: "The international standard for phone numbers: a plus sign, the country code and at most 15 digits in all." },
		{ question: "Why is a short number such as 112 not valid?", answer: "Emergency and service numbers are not part of the normal numbering plan." },
	],
	seoDescription: "Parse phone numbers into E.164, international and national form with country and type. Several at once, checked by the rules of libphonenumber.",
};

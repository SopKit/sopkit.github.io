import type { ManualToolContent } from "../../tool-manual-content";

// Sources: support.google.com/business/answer/3039617 and answer/3038177
export const content: ManualToolContent = {
	whatItIs: `A Google Business Profile has a "From the business" box of up to 750 characters. Enter what you do, where, since when and what is different about you, and this page joins the facts into a description, counts the characters and checks it against Google's published rules.

## What Google does not accept there

The rules are short, and the checker looks for each of them in your text:

- No links or web addresses.
- No focus on prices, sales or special offers. Those go in an Offer post.
- No gimmicks: strings of capitals, repeated punctuation, emoji as decoration.

It also points out a phone number, which has its own field, and words such as best, leading and one-stop. Google does not forbid those. They are just wasted space, because every competitor uses them.

In a test, "BEST shop EVER! Everything on sale, -50%. Visit www.x.com or call 98765 43210" set off warnings for the address, the discount, the phone number, the capitals and the word best.

## From facts to text

The example is a bicycle workshop. The boxes say Rana Cycles, bicycle repair shop, Kothrud, 2011, four services, three kinds of customer, and one difference: "We lend you a bike while yours is in the shop". The description begins:

"Rana Cycles is a bicycle repair shop in Kothrud, open since 2011. We offer same-day puncture repair, gear tuning, wheel building and second-hand bikes for commuters, school children and weekend riders. We lend you a bike while yours is in the shop."

Everything in it can be checked by a customer. If you leave a box empty, its sentence disappears; the page does not add "years of experience" on your behalf.

## Put the useful part first

On a phone, long text is often cut short with a link to read more. The first two sentences should say what you are and what people come to you for. History and practical notes, such as parking, languages or whether to book, can follow.

## Will it help you rank?

Do not expect it to. Google's own advice on local ranking talks about relevance, distance and prominence, and what you can control there is mostly your category, a complete and correct profile, and reviews. Repeating "plumber in Leeds" six times in the description makes it worse to read. Write it for a person choosing between three names on a map.

## Adding it to your profile

Search for your business while signed in to the account that manages it, choose Edit profile, and look for the Description field. Google may review the change before it appears.`,
	features: [
		"Live count against the 750-character limit",
		"Warnings for links, offers, phone numbers and shouting, based on Google's rules",
		"Points out empty phrases such as leading or one-stop",
		"Skips the sentence for any box you leave blank",
		"Works for shops, clinics, restaurants and firms that travel to customers",
	],
	howToUse: {
		name: "How to write a Google Business Profile description",
		steps: [
			{ name: "Clear the made-up shop", text: "Press Clear the form so none of the sample facts reach your profile." },
			{ name: "Enter the basics", text: "Business name, What it is, Areas you serve and Open since (year)." },
			{ name: "List services in order", text: "Put the one people ask for most at the front of Main services or products." },
			{ name: "Write the difference", text: "One thing a customer would mention to a friend beats three adjectives." },
			{ name: "Clear the warnings and paste", text: "Edit until none remain, then add it under Edit profile on Google." },
		],
	},
	faqs: [
		{ question: "How long can a Google Business Profile description be?", answer: "750 characters including spaces. There is no minimum, and 300 to 500 well-chosen ones are plenty for most shops." },
		{ question: "Can I put keywords in it?", answer: "Name your services the way customers do, once each. Lists of place names and repeated phrases look like spam to readers and to reviewers at Google." },
		{ question: "Why was my description rejected?", answer: "The usual causes are a link, an offer, or text about something other than the business. Paste the rejected text into the draft box here to see which rule it touches." },
		{ question: "Can I mention that we are family-run or award-winning?", answer: "Yes, if it is true. Name the award and the year so that it can be checked." },
		{ question: "Does a business without a shop front get a description?", answer: "Yes. Leave the address off if you only travel to customers, and list the areas you cover." },
	],
	seoDescription: "Turn facts about your shop into a Google Business Profile description under 750 characters, checked for links, offers and other things Google rejects.",
};

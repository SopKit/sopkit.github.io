import type { ManualToolContent } from "../../tool-manual-content";

// Sources: support.google.com/business/answer/3474050, support.google.com/contributionpolicy/answer/7400114,
// HHS press release on the Manasa Health Center settlement (June 2023).
export const content: ManualToolContent = {
	whatItIs: `Paste a review your business received, set the star rating, and get a short public reply to edit and post. It is for owners and managers answering real customers. It does not write reviews, and it will not help you get one changed.

## Who the reply is for

The reviewer may never come back to read it. The people deciding whether to book with you will. They look for three things: did you notice what the complaint was about, did you say what happens next, and did you stay calm. A reply that starts "We strive to provide excellent service" answers none of them.

So the page looks in the review for subjects such as waiting, staff, food, price, cleanliness or delivery and puts them in the boxes for you to correct. It does this by matching words, not by understanding them, so read what it found.

## Example

The review, two stars: "Waited 40 minutes for a table we had booked and the waiter was rude. Pizza was cold."

The page picked out the wait, the staff and the food. The owner kept only the wait, because that was the part she had fixed, chose We have changed something and typed "added a second host on Friday evenings". The reply:

"Hi Karen, I am sorry about the wait. Since then we have added a second host on Friday evenings. Please contact me at sam@corner.example so that I can put it right."

That is 31 words. It names one problem, reports one change and moves the rest to email. It would have been fairer to mention the waiter too, and she could have added that in the box.

## When you think the review is wrong

Choose Our records differ and give the one fact you are sure of. The draft adds "I may be missing part of the story", which leaves both of you a way out. Do not post order details, phone numbers or messages to prove a point. If the review is fake or breaks Google's rules, report it from your profile; a public argument stays there after the review has gone.

## Clinics, lawyers and banks

Tick the confidentiality box if you owe people privacy. Then no reply says or hints that the writer was a client, even if they said so themselves, and praise is answered with thanks only. This has cost money: in 2023 a New Jersey psychiatric practice paid $30,000 to settle a US government case over patient information in its replies to reviews.

## Rules to keep to

Google bans offering anything in exchange for a review being posted, changed or removed. If your edited reply links a gift or refund to a new rating, a warning appears. Google also checks replies before they show, and tells the reviewer when yours goes live, so a reply written in anger reaches the person at once.

Use Another wording when you answer several reviews in a row. Ten identical thank-yous look worse than three real ones.`,
	features: [
		"Finds likely subjects in the review and lets you correct them",
		"Different replies for praise, mixed reviews and complaints",
		"Confidential mode for health, legal and money businesses",
		"Warns about incentives, insults and legal threats in your edited text",
		"Never invents a fix: an unfilled one stays in square brackets",
	],
	howToUse: {
		name: "How to reply to a customer review",
		steps: [
			{ name: "Paste the review", text: "Set Their rating and the reviewer's name." },
			{ name: "Correct the subjects", text: "Edit What went wrong or What they liked so that they match what the person said." },
			{ name: "Say where things stand", text: "Under What you can say about it, choose the line that is true today." },
			{ name: "Give a private contact", text: "Use an address or number that someone answers." },
			{ name: "Edit, then post it yourself", text: "Copy the reply to Google, Tripadvisor or wherever the review is, and press Next review to go on." },
		],
	},
	faqs: [
		{ question: "Should I reply to every review?", answer: "Answer every complaint and every review that says something specific. A five-star rating with no text needs a line at most." },
		{ question: "How quickly should I answer a bad review?", answer: "Within a few days, but not in the first hour if it made you angry. Find out what happened first." },
		{ question: "Can I offer a refund in my reply?", answer: "You can offer to put a problem right, and it is better to do it in private. What you cannot do is make it depend on the review being changed." },
		{ question: "Does it work for Tripadvisor, Trustpilot or Play Store reviews?", answer: "The text does. Length limits differ, and the Play Store's is short, so check the count under the draft." },
		{ question: "Should I use the customer's name?", answer: "The first name they posted under is fine. Leave it out if you ticked the confidentiality box and the full name is not public." },
	],
	seoDescription: "Paste a review you received and get a short public reply to edit, with a confidential mode for clinics and law firms. Answers reviews, never writes them.",
};

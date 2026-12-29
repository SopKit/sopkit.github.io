import type { ManualToolContent } from "../../tool-manual-content";

// Sources: gov.uk/accepting-returns-and-giving-refunds, europa.eu/youreurope (withdrawal),
// Consumer Protection (E-Commerce) Rules 2020 (rules 4, 6, 7).
export const content: ManualToolContent = {
	whatItIs: `Enter how many days customers have, who pays the postage and what you sell, and this page writes a refund and returns policy your customers can follow. It also compares your terms with the basic consumer rules in the UK, the EU and India and tells you when they clash. The rules are summarised, so have someone who knows your local law look over the final text.

## Two different refunds

Shops get into trouble by mixing these up, so the draft keeps them in separate sections.

A change of mind is a favour in some countries and a right in others. You set the window, within the law.

A faulty, damaged or wrong item is not a favour anywhere the tool covers. The draft says your day limit does not apply to it, and that you repay the return postage. If your present policy says "no refunds" with no exception, that is the first line to fix.

## What the law sets, place by place

- United Kingdom: online buyers can cancel within 14 days of delivery without giving a reason, then have 14 more days to send the item back. You refund within 14 days of receiving it, including the standard delivery charge they first paid.
- European Union: the same 14-day right to cancel applies to most online purchases, with exceptions such as made-to-order goods and food that spoils.
- India: under the E-Commerce Rules, 2020 a seller cannot refuse goods that are defective, not as described or late. The business must publish a grievance officer's name, acknowledge complaints within 48 hours and settle them within one month. The draft adds that section when you choose India.
- United States: there is no federal right to return something you simply do not want, but many states have rules about how a policy must be displayed.

## An example of a clash

A stationery shop set 7 days, unopened items only, with most customers in the UK. The panel called Check against the law raised two points: a 7-day limit is only possible for sales made in person, and online buyers may open and examine what they ordered. Changing the window to 30 days and choosing May be opened and tried cleared both.

The shop also listed personalised items and food as things it cannot take back. The draft puts "unless they are faulty" before that list, because a wrongly spelled engraving is still the shop's mistake.

## Terms worth thinking about

A longer window can lower returns, since nobody rushes a parcel back to beat a deadline. Restocking fees annoy buyers and are not allowed on UK and EU cancellations, so the draft has none. For downloads sold to UK and EU customers, the 14-day right ends early only if the buyer agreed to that before the download began, which means a tick box at your checkout and not only a sentence here.

Print the days in your order email as well. Few people read the policy before they need it.`,
	features: [
		"Separates changed-my-mind returns from faulty goods",
		"Compares your day limits with UK and EU cancellation rights as you type",
		"Adds the grievance officer section for shops selling in India",
		"Handles goods, downloads and services, alone or together",
		"States who pays postage in each case",
		"Keeps the text free of restocking fees and store-credit-only terms",
	],
	howToUse: {
		name: "How to write a refund policy for an online shop",
		steps: [
			{ name: "Describe the shop", text: "Enter Store name and Support email, choose where Most customers are in, and tick what you sell." },
			{ name: "Set the days", text: "Fill in Days to return an item and Days to pay the refund. A zero means no change-of-mind returns." },
			{ name: "Decide postage and condition", text: "Pick who pays under Return postage, and the State of returned items you accept." },
			{ name: "Clear the warnings", text: "Read Check against the law and change any term it questions." },
			{ name: "Publish it before checkout", text: "Copy the text to its own page and link it from the basket and the order email." },
		],
	},
	faqs: [
		{ question: "Can I have a no refunds policy?", answer: "Not for faulty or misdescribed goods in the places covered here. For a change of mind you can in many countries, but not for online sales to UK and EU consumers." },
		{ question: "Can I offer store credit instead of money?", answer: "As an extra choice, yes. Where the customer has a legal right to a refund, it must go back the way they paid unless they agree to something else." },
		{ question: "Which country's rules apply if I ship abroad?", answer: "Consumers often keep the protection of the country they live in when you sell to that country. Writing one policy that meets the strictest place you ship to is the simplest answer." },
		{ question: "Do services and bookings have the 14-day right?", answer: "Usually, for services booked online in the UK and EU, but hotel rooms, event tickets and similar bookings for a set date are common exceptions. Check yours before you use that section." },
		{ question: "How long can I take to pay a refund?", answer: "In the UK, 14 days from getting the item back when an online order is cancelled. Faster is better: a customer waiting for money is a customer about to dispute the card payment." },
	],
	seoDescription: "Write a returns and refund policy for goods, downloads or services, and see where your day limits clash with UK, EU or Indian consumer rules. Draft only.",
};

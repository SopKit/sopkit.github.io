import type { ManualToolContent } from "../../tool-manual-content";

// Sources: CMA37 unfair contract terms guidance (22 July 2026), Consumer Protection (E-Commerce) Rules 2020
// rr. 4(2), 4(5), 4(9), IT Rules 2021 r. 3(2) as amended February 2026, Directive (EU) 2023/2673,
// Digital Services Act art. 14, Nguyen v. Barnes & Noble, 763 F.3d 1171 (9th Cir. 2014).
// Word and section counts were read from the finished drafts.
export const content: ManualToolContent = {
	whatItIs: `This page writes the terms and conditions for a website or app from six tick boxes: accounts, posts from users, one-off sales, subscriptions, information people may act on, and links. Only what you tick appears in the text. It is a draft to start from, not legal advice.

## What terms are for

Terms are the contract between you and the people who use your site. A privacy policy tells visitors what happens to their data and is often required by law. Terms are usually voluntary, and they earn their place when something can go wrong: a user posts a stolen photo, a customer disputes a renewal, or somebody copies half of your site.

If your site is a few pages about your work, with no accounts and no sales, you may not need them at all.

## An example

Leaf Notes is a small Indian plant-care site. With no box ticked it gets seven sections and about 360 words: who runs it, when the terms apply, your content, what is not allowed, liability, changes, and law and courts.

Tick accounts, posts, subscription and links, and the draft grows to twelve sections and about 730 words. The new parts say that you can close an account but have to give a reason, that a user keeps the rights in a post, how a renewal is cancelled, and by when a complaint is answered.

## The liability clause is not the usual one

Most templates exclude all liability "to the fullest extent permitted by law". For private customers that sentence does not do what it promises. The British competition authority says in its guidance of July 2026 that a vague addition of this kind does not make an unfair exclusion fair, and that nobody can exclude liability for a death or injury they caused by negligence.

So the draft for private people says something narrower. You answer for loss that could be expected if you break the terms or are careless. You do not answer for loss nobody could foresee, or that ordinary steps would have prevented. If you choose Only businesses, the draft uses a stricter version with a limit on the amount, because companies have less protection. Do not pick it to get the shorter clause: if private people can sign up, it can be struck out.

## Law, courts and complaints

Name the country or state you work from and the court near you. For consumers the draft adds that they keep the protection of their home law and can go to court where they live. In the UK and the EU they have that right anyway.

If most of your users are in India and you sell or host posts, a complaints section with a grievance officer is added. The times in it come from the rules: 48 hours and one month for orders, 24 hours and seven days for posts.

## Getting people to agree

Terms bind only somebody who had a fair chance to see them. In 2014 a US appeals court refused to apply the terms of Barnes & Noble, which were linked at the bottom of each page. Put a tick box, empty at first, beside the button for signing up or paying, and note the date of the version each user accepted.

## What is missing

The draft has no arbitration clause, no waiver of class actions and no terms for marketplaces, where users sell to each other. Rules for gambling, health services, finance and children are not covered either. For any of those, ask a lawyer first.`,
	features: [
		"Six tick boxes, each with its own section",
		"A separate version of the liability clause for private customers and for businesses",
		"Grievance officer and answer times for sites with users in India",
		"Renewal, cancellation and price notice for subscriptions",
		"Lists the empty places and what to set up before you publish",
		"You can edit the draft in place, then copy it, save it as .txt or print it",
	],
	howToUse: {
		name: "How to write terms and conditions for a website",
		steps: [
			{ name: "Fill in Your site", text: "Enter the name, who runs it, a contact email and, if you sell anything, the postal address." },
			{ name: "Tick What the site offers", text: "Some boxes open a further field, such as Minimum age or How to cancel." },
			{ name: "Choose users, law and courts", text: "Say whether private people use the site, where most of them are, and which law and courts apply." },
			{ name: "Work through Before you publish", text: "Fill every place in square brackets, and set up what the list names, for example a tick box at sign-up." },
			{ name: "Publish the page", text: "Copy the text to its own page, link it in the footer and at sign-up, and keep a copy of each version." },
		],
	},
	faqs: [
		{ question: "Are terms and conditions required by law?", answer: "Not in general. But rules for online sales often ask for information that people put there, such as your name and address, the price, cancellation and complaints." },
		{ question: "Terms and conditions, terms of use, terms of service: is there a difference?", answer: "No legal one. Shops tend to say terms and conditions, apps say terms of service. What counts is the content." },
		{ question: "Can I copy the terms of a large company?", answer: "Better not. The text is protected, and it describes their arbitration rules, courts and products. A clause that does not fit your site can turn against you." },
		{ question: "Can I change the terms later?", answer: "Yes, for a reason the terms name. Tell account holders and subscribers in advance; the draft promises 30 days unless you enter another number." },
		{ question: "Where do refunds go?", answer: "On a page of their own. The section on orders only links to it, so that you can change the refund rules without touching the contract." },
		{ question: "Does this page keep what I type?", answer: "No. The draft is put together in your browser. Copy or save it before you close the tab." },
	],
	seoDescription: "Write terms and conditions for a website or app from six tick boxes: accounts, posts, sales, subscriptions. Fair clauses in plain words, not legal advice.",
};

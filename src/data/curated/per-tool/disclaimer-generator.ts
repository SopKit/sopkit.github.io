import type { ManualToolContent } from "../../tool-manual-content";

// Sources: FTC endorsement guidance (disclosure close to the recommendation),
// Amazon Associates agreement sentence. Example built in the tool, 2026-12-29.
export const content: ManualToolContent = {
	whatItIs: `A website disclaimer tells readers the limits of what you publish: that you may be wrong, that you earn from some links, that an article is not a doctor's opinion. Pick the subjects your site touches and you get a short page with one paragraph for each. Treat it as a draft to check, since nobody here has reviewed your site or your local law.

## Which paragraphs a site needs

Choose by content, not by caution. A few common cases:

- A running blog that links to shoes on Amazon: general information, affiliate links, and exercise or diet.
- A personal finance newsletter: general information, money, and links to other sites.
- A gadget reviewer who is sent products: sponsored posts or free products, affiliate links, and other companies' names.
- An engineer who writes about work: personal opinions, with the employer named if you wish.

The first of those, for a site called Trail Notes, came to 159 words. It includes the sentence Amazon requires from its associates, word for word: "As an Amazon Associate I earn from qualifying purchases."

## What a disclaimer can and cannot do

It sets expectations, and it can help show that you did not promise a result. It cannot excuse a false claim, remove a reader's legal rights or shift blame for harm you caused by carelessness. Courts in many countries ignore wording that tries. That is why the closing line of this draft says so openly, and why you will not find "we accept no liability for anything whatsoever" in it.

Nor does it replace a licence. If your country restricts who may give medical, legal or investment advice, saying "this is not advice" above what is plainly advice will not help.

## Affiliate links need more than this page

In the United States the FTC wants the disclosure close to the recommendation, where a reader will see it before clicking. A page linked from the footer does not do that. Put a line at the top of each post that has paid links, such as "I get commissions for purchases made through links in this post", and keep this page as the longer explanation. The draft tells readers that such a line exists, so make sure it does.

## Three things to check in your copy

Name a qualification only if you hold it and would show the certificate. Tick Results and testimonials only if you publish some, and if most customers do worse than your examples, say what the usual outcome is. Read each paragraph against one real page of your site; if they disagree, change the page or untick the box.`,
	features: [
		"Eleven subjects, each a separate paragraph you can leave out",
		"The exact Amazon Associates sentence, plus space for other programmes",
		"Room for a professional qualification, your employer and the brands you discuss",
		"Says what else is needed, such as a notice beside each paid link",
		"No blanket waiver of liability, which readers and courts give little weight",
	],
	howToUse: {
		name: "How to make a website disclaimer",
		steps: [
			{ name: "Enter the site", text: "Site name and Email for corrections are used in the text. Published by is optional." },
			{ name: "Tick your subjects", text: "Under What it covers, choose only those that appear on your site." },
			{ name: "Fill the extra boxes", text: "Some ticks open a box, for example I am an Amazon Associate or the brands you write about." },
			{ name: "Read Also needed", text: "It lists what this page cannot do by itself, such as notices inside posts." },
			{ name: "Edit and publish", text: "Adjust the wording to your voice, then copy it to a page linked from the footer." },
		],
	},
	faqs: [
		{ question: "Is a disclaimer required by law?", answer: "Not as a page in general. Particular statements are: paid and affiliate relationships must be disclosed in many countries, and some professions have required wording." },
		{ question: "What is the difference between a disclaimer and terms and conditions?", answer: "Terms are rules for using your site or service. A disclaimer is information about the limits of your content, and nobody has to agree to it." },
		{ question: "Can I use it for a YouTube channel or a podcast?", answer: "Yes, with light edits. Put the affiliate and sponsorship lines in the description of each episode, where people see them." },
		{ question: "Does 'not financial advice' protect me?", answer: "Only so far as it is true. General education is fine in most places; telling one person which share to buy may need authorisation whatever the page says." },
		{ question: "Should it be long?", answer: "No. Paragraphs about subjects you never cover make the ones that matter harder to find." },
	],
	seoDescription: "Write a website disclaimer from eleven subjects: affiliate links, health, money, opinions and more. Includes Amazon's required sentence. Draft only.",
};

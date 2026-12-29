import type { ManualToolContent } from "../../tool-manual-content";

export const content: ManualToolContent = {
	whatItIs: `The price of a website is the hours it takes multiplied by an hourly rate, plus what it costs to keep running. Enter the rate you were quoted, tick the work your site needs and correct the hours, and the page gives a range for the build and a figure for the first year.

## Why there is no ready-made price here

Rates for the same work differ several times over between countries, and between a student and an agency. A page that promises "a five-page site costs X" has made that number up for you. The rate and hours loaded here are starting guesses too. They are there so you can see how the sum works, and each one is a field you can change.

## The sum on the page

At $40 an hour, five pages at three hours each are 15 hours. Design takes 16, set-up 8, and writing and images 10, another 34. That is 49 hours or $1,960. A reserve of 20% adds almost ten hours and brings the upper end to $2,352.

Then come the running costs: $150 for hosting, domain and licences and one hour of upkeep a month make $630 a year. The first year is $2,982 in all, over half as much again as the lower build price.

## What moves the total most

- A shop. Products, payment, shipping rules and tax are far more work than a page of text. With 40 hours for it, the example rises from $2,352 to $4,272 at the upper end.
- Content. If you deliver finished text and good photos, set Writing and images to 0. Waiting for content is also a common reason for projects running late.
- Changes along the way. The reserve is for these. Leave it out only when the design and text are final before work starts.
- Pages that share one layout. Twenty product pages from one template need less than an hour each, so lower Hours for each page.

## Comparing two quotes

Ask both sides for hours by item and put them in here one after the other. A quote without a breakdown cannot be compared, and a much lower one often leaves something out: phone layout, text, set-up of e-mail, or training. Ask who owns the domain, the design and the code afterwards, and what an hour costs once the site is live.

Site builders with a monthly fee are a different sum. For a page with opening hours and a contact form they may be all you need.`,
	features: [
		"Uses your rate and your hours, with no built-in price list",
		"Seven kinds of extra work to switch on, from design to an online shop",
		"Range with and without a reserve for changes",
		"Counts hosting, licences and upkeep, and adds up the first year",
		"Rupee, dollar, euro or pound",
	],
	howToUse: {
		name: "How to budget for a website",
		steps: [
			{ name: "Set the rate", text: "Type the Hourly rate from a quote, or your own if you build it yourself." },
			{ name: "Count the pages", text: "Fill in Number of pages and Hours for each page." },
			{ name: "Switch on the extras", text: "Go through Work besides the pages and change the hours that look wrong to you." },
			{ name: "Add what comes later", text: "Enter a Reserve, the yearly fees and the upkeep." },
			{ name: "Read the estimate", text: "Cost to build shows the range, First year in all includes the running costs." },
		],
	},
	faqs: [
		{ question: "How much does a five-page website cost?", answer: "It depends on who builds it. With the example hours it is about 50 to 60 hours of work, so multiply that by the rate you are offered." },
		{ question: "What does a website cost per year?", answer: "At least the domain and hosting, plus paid themes or plugins and the time for updates and backups. Put your own amounts in the last panel." },
		{ question: "Should I choose a fixed price or an hourly rate?", answer: "A fixed price suits a site that is fully described. An hourly rate is fairer when you expect to change your mind." },
		{ question: "Are taxes included?", answer: "No. Add GST or VAT if your supplier charges it." },
		{ question: "Can freelancers use this for a quote?", answer: "Yes. Enter your own rate and copy the result, then write down what is not included." },
	],
	seoDescription: "Budget for a website from your own hourly rate and hours for pages, design, content or a shop. Shows a build range and what it costs in the first year.",
};

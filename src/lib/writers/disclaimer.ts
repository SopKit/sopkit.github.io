import { bare, clean, joinWords, longDate, orGap, paragraphs, splitList, type DateStyle } from "./draft";

export type DisclaimerTopic = "general" | "affiliate" | "health" | "money" | "legal" | "fitness" | "opinion" | "links" | "sponsored" | "trademark" | "results";

export interface DisclaimerInput {
	site: string;
	owner: string;
	email: string;
	date: string;
	dateStyle: DateStyle;
	topics: Record<DisclaimerTopic, boolean>;
	amazon: boolean;
	programmes: string;
	credential: string;
	employer: string;
	brands: string;
}

export const DISCLAIMER_TOPICS: { id: DisclaimerTopic; label: string; hint: string }[] = [
	{ id: "general", label: "General information", hint: "Pages can be out of date or wrong" },
	{ id: "affiliate", label: "Affiliate links", hint: "You earn a commission on some links" },
	{ id: "sponsored", label: "Sponsored posts or free products", hint: "A brand paid you or sent you something" },
	{ id: "health", label: "Health or medical content", hint: "Not a substitute for a doctor" },
	{ id: "fitness", label: "Exercise or diet", hint: "Readers might try it at home" },
	{ id: "money", label: "Money or investing", hint: "Not personal financial advice" },
	{ id: "legal", label: "Legal or tax topics", hint: "Not legal advice" },
	{ id: "results", label: "Results and testimonials", hint: "Other people may not get the same outcome" },
	{ id: "opinion", label: "Personal opinions", hint: "Your views are not your employer's" },
	{ id: "links", label: "Links to other sites", hint: "You do not control them" },
	{ id: "trademark", label: "Other companies' names", hint: "You review or mention brands" },
];

export function buildDisclaimer(input: DisclaimerInput): string {
	const site = orGap(input.site, "site name");
	const on = input.topics;
	const programmes = splitList(input.programmes).filter((name) => !(input.amazon && /amazon/i.test(name)));
	const credential = bare(input.credential);
	const employer = bare(input.employer);
	const brands = splitList(input.brands);
	const email = clean(input.email) || "[contact email]";
	const parts: [boolean, string, string][] = [
		[
			on.general,
			"Accuracy",
			`We write ${site} with care, but pages can contain mistakes or go out of date. Check anything important with a second source before you act on it. If you find an error, tell us at ${email} and we will look at it.`,
		],
		[
			on.affiliate,
			"Affiliate links",
			`Some links on ${site} are affiliate links. If you buy through one, we may be paid a commission, and the price you pay does not change.${input.amazon ? " As an Amazon Associate I earn from qualifying purchases." : ""}${
				programmes.length > 0 ? ` We ${input.amazon ? "also " : ""}take part in ${joinWords(programmes)}.` : ""
			} Posts that contain these links say so beside the link.`,
		],
		[
			on.sponsored,
			"Sponsored content and free products",
			"When a company has paid for a post, or sent us a product to review, the post says so at the top. We do not promise companies a favourable review.",
		],
		[
			on.health,
			"Health information",
			`Health pages here are for general information. They cannot take your history, other medicines or symptoms into account, so do not use them to diagnose yourself or to start, stop or change a treatment. Ask a doctor or pharmacist. In an emergency, call your local emergency number.${
				credential ? ` The author is ${credential}; reading this site does not make you their patient.` : ""
			}`,
		],
		[
			on.fitness,
			"Exercise and diet",
			"Stop if something hurts. If you are pregnant, injured, or have a heart, joint or eating disorder, speak to a health professional before you follow a workout or diet from this site.",
		],
		[
			on.money,
			"Money",
			`Nothing here is a personal recommendation to buy, sell or hold an investment. We do not know your income, debts or goals. Prices fall as well as rise, and past returns do not predict future ones.${
				credential && !on.health ? ` The author is ${credential}.` : ""
			} Speak to a licensed adviser before you commit money.`,
		],
		[
			on.legal,
			"Legal and tax topics",
			"Law and tax differ by place and change often. Our articles describe the general position and are not advice on your case. Reading them, or emailing us, does not make us your lawyer or tax adviser.",
		],
		[
			on.results,
			"Results",
			"The results and testimonials we publish are individual cases, not typical ones, unless we say otherwise. Yours will depend on where you start and what you do.",
		],
		[
			on.opinion,
			"Opinions",
			employer ? `Opinions here are the author's own. They are not the views of ${employer}.` : "Opinions here are the author's own and not those of any employer or client.",
		],
		[on.links, "Links to other sites", "We link to pages we think are useful, but we do not run them and cannot vouch for what they say today or for how they handle your data."],
		[
			on.trademark,
			"Names and trademarks",
			`${brands.length > 0 ? joinWords([...brands, "other product"]) : "Product and company"} names belong to their owners. We use them to say what we are writing about. That does not mean the owners approve of, or are connected with, ${site}.`,
		],
	];
	const active = parts.filter(([show]) => show);
	const owner = bare(input.owner);
	return paragraphs(
		`Disclaimer for ${site}`,
		`Last updated: ${longDate(input.date, input.dateStyle) || "[date]"}`,
		owner ? `${site} is published by ${owner}.` : "",
		...(active.length > 0 ? active.map(([, title, body]) => `${title}\n${body}`) : ["[tick at least one subject on the form]"]),
		"This page does not limit any right you have by law, or any liability that the law does not allow us to limit.",
	);
}

export function disclaimerTodo(input: DisclaimerInput): string[] {
	const out: string[] = [];
	if (input.topics.affiliate) {
		out.push("This page alone is not enough for affiliate links. The US FTC wants the disclosure close to each recommendation, for example: I get commissions for purchases made through links in this post.");
	}
	if (input.topics.sponsored) out.push("The draft promises a notice at the top of each sponsored post. Add one to the posts you already have.");
	if (input.topics.health || input.topics.money) out.push("A disclaimer does not make it lawful to give regulated medical or investment advice without a licence.");
	if (input.topics.results) out.push("If most customers do worse than the examples you show, say what a typical customer gets.");
	return out;
}

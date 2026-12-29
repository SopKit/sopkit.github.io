import { bare, clean, joinWords, longDate, orGap, paragraphs, type DateStyle } from "./draft";
import type { Market } from "./refund-policy";

/**
 * Builds website terms from what the site offers. A section appears only when
 * its box is ticked. The liability and court clauses follow the CMA guidance on
 * unfair terms (CMA37, 22 July 2026): no blanket exclusions for consumers.
 */
export type Feature = "accounts" | "posts" | "sales" | "subscription" | "advice" | "links";
export type Audience = "consumers" | "business";

export interface TermsInput {
	site: string;
	url: string;
	owner: string;
	address: string;
	email: string;
	date: string;
	dateStyle: DateStyle;
	features: Record<Feature, boolean>;
	audience: Audience;
	market: Market;
	minAge: string;
	refundPage: string;
	period: "month" | "year";
	cancelHow: string;
	topics: string;
	noticeDays: string;
	law: string;
	courts: string;
	officer: string;
}

export const FEATURES: { id: Feature; label: string; hint: string }[] = [
	{ id: "accounts", label: "User accounts", hint: "People sign up and log in" },
	{ id: "posts", label: "Posts from users", hint: "Comments, reviews, photos or files that others can see" },
	{ id: "sales", label: "One-off sales", hint: "Goods, downloads, courses or bookings paid once" },
	{ id: "subscription", label: "Subscription", hint: "A payment that renews by itself" },
	{ id: "advice", label: "Information people may act on", hint: "Health, money, law, training plans" },
	{ id: "links", label: "Links to other sites", hint: "Including affiliate links" },
];

function whole(value: string, min: number, max: number): number | null {
	const text = value.trim();
	if (!/^\d{1,3}$/.test(text)) return null;
	const n = Number(text);
	return n >= min && n <= max ? n : null;
}

const mustShowAddress = (input: TermsInput) =>
	(input.features.sales || input.features.subscription) && (input.market === "uk" || input.market === "eu" || input.market === "india");

export function buildTerms(input: TermsInput): string {
	const { features } = input;
	const site = orGap(input.site, "site name");
	const owner = orGap(input.owner, "your name or company");
	const email = clean(input.email) || "[contact email]";
	const url = clean(input.url);
	const address = bare(input.address) || (mustShowAddress(input) ? "[postal address]" : "");
	const age = whole(input.minAge, 1, 99);
	const notice = whole(input.noticeDays, 1, 365);
	const noticeText = notice === null ? "[number of days]" : `${notice} ${notice === 1 ? "day" : "days"}`;
	const consumer = input.audience === "consumers";
	const paid = features.sales || features.subscription;
	const lasting = features.accounts || features.subscription;
	const sections: [string, string][] = [];

	sections.push([
		"Who we are",
		`${site}${url ? ` (${url})` : ""} is run by ${owner}${address ? `, ${address}` : ""}. You can reach us at ${email}. In these terms, "we" means ${owner} and "you" means the person or company using the site.`,
	]);
	const asks = joinWords([features.accounts && "open an account", features.sales && "place an order", features.subscription && "start a subscription"].filter((x): x is string => Boolean(x)), "or");
	sections.push([
		"When these terms apply",
		`They apply whenever you use the site.${asks ? ` When you ${asks}, we ask you to agree to them first.` : ""} If you do not agree with them, please do not use the site.`,
	]);
	sections.push([
		"Our content",
		`The text, pictures and code on the site belong to us or to people who let us use them. You may read, save and print pages for your own ${consumer ? "use" : "work"} and link to them. Ask us before you republish or sell any of it.`,
	]);
	sections.push([
		"What is not allowed",
		[
			"You must not use the site to:",
			"- break the law or harm somebody else's rights;",
			"- get into accounts, data or systems that are not yours;",
			"- spread malware, or send so many requests that the site suffers for others;",
			"- copy large parts of it automatically without our permission.",
		].join("\n"),
	]);
	if (features.accounts) {
		sections.push([
			"Your account",
			`You must be at least ${age === null ? "[minimum age]" : age} years old to open an account. Give correct details, keep your password to yourself, and tell us if somebody else has used your account.\n\nYou can close your account at any time by writing to ${email}. We may suspend or close it if you seriously or repeatedly break these terms. We tell you why, and unless the law or somebody's safety stands against it, we warn you first and give you time to save your data.`,
		]);
	}
	if (features.posts) {
		sections.push([
			"What you post",
			`What you post stays yours. You allow us to store it, show it on the site and adapt its size and format, without payment and for as long as it is on the site. Post only what you made yourself or are allowed to use.\n\nWe may remove a post that breaks these terms or the law, and we tell you why. If you think a post is illegal or copies your work, write to ${email} with its address and the reason.`,
		]);
	}
	if (features.sales) {
		sections.push([
			"Orders and prices",
			`Before you order, we show the full price with taxes and delivery. The contract starts when we confirm the order by email. If a price was an obvious mistake, we tell you, and you choose between the correct price and your money back.\n\nReturns, cancellations and refunds are explained in our refund policy: ${clean(input.refundPage) || "[address of your refund policy]"}.`,
		]);
	}
	if (features.subscription) {
		sections.push([
			"Subscription",
			`A subscription renews every ${input.period} at the price you agreed to, until you cancel. You can cancel at any time ${bare(input.cancelHow) || "[how to cancel, for example under Settings > Plan]"}. You keep access until the end of the time you have paid for.\n\nIf the price goes up, we email you at least ${noticeText} before. The new price applies only if you stay after that date.`,
		]);
	}
	if (features.advice) {
		sections.push([
			"Information, not advice",
			`What you read here about ${bare(input.topics) || "[your subjects]"} is general information. We do not know your situation. Talk to a qualified person before you decide something important.`,
		]);
	}
	if (features.links) {
		sections.push(["Links to other sites", "Some pages link to sites run by others. We do not control those sites, and their own terms apply there."]);
	}
	sections.push([
		"If something goes wrong",
		consumer
			? `We run the site with reasonable care, but we cannot promise that it is always available or free of mistakes. If we break these terms or do not take reasonable care, we are responsible for the loss that you and we could have expected to follow from it. We are not responsible for loss nobody could foresee, for loss you could have prevented with ordinary steps such as keeping a copy of your own files, or for the lost profit of a business that uses the site.${
					paid ? " If what you bought is faulty or not as described, you have the rights that consumer law gives you, whatever these terms say." : ""
				} We never limit our liability for death or injury caused by our negligence, or for fraud.`
			: `The site is for businesses and is provided as it is. We are not liable for lost profit, lost data or indirect loss. ${
					paid ? "In any period of twelve months, our total liability is limited to what you paid us in that period. " : ""
				}None of this limits liability for death or injury caused by negligence, for fraud, or for anything else that cannot be limited by law.`,
	]);
	sections.push([
		"Changes to these terms",
		`We may change these terms when the law changes, when the site offers something new or stops offering it, or to close a security gap. The date at the top shows the current version.${
			lasting ? ` If a change affects your ${joinWords([features.accounts && "account", features.subscription && "subscription"].filter((x): x is string => Boolean(x)), "or")}, we email you at least ${noticeText} before it applies, and you can leave before then.` : ""
		}${features.sales ? " An order you have already placed keeps the terms it was placed under." : ""}`,
	]);
	if (input.market === "india" && (paid || features.posts)) {
		const times = [
			paid ? "Complaints about an order or payment are acknowledged within 48 hours and settled within one month." : "",
			features.posts ? "Complaints about posts are acknowledged within 24 hours and settled within seven days." : "",
		].filter(Boolean).join(" ");
		sections.push(["Complaints", `Our grievance officer is ${orGap(input.officer, "grievance officer's name")}, ${email}. ${times}`]);
	}
	const law = `The law of ${orGap(input.law, "your country or state")} applies to these terms.`;
	const courts = `Disputes can be brought before the courts of ${orGap(input.courts, "your city or district")}.`;
	sections.push([
		"Law and courts",
		consumer
			? `${law} ${courts} If you are a consumer, you also keep the protection of the law where you live, and you can bring your case there.${
					input.market === "uk" || input.market === "eu" ? " We can take you to court only where you live." : ""
				}`
			: `${law} ${courts}`,
	]);

	return paragraphs(
		`Terms and conditions for ${site}`,
		`Last updated: ${longDate(input.date, input.dateStyle) || "[date]"}`,
		...sections.map(([title, body], index) => `${index + 1}. ${title}\n${body}`),
	);
}

/** What the owner must still do or check; shown beside the draft, never inside it. */
export function termsTodo(input: TermsInput): string[] {
	const { features, market } = input;
	const paid = features.sales || features.subscription;
	const consumer = input.audience === "consumers";
	const out: string[] = [];
	if (features.accounts || paid) {
		out.push("Put an empty tick box with a link to these terms beside the sign-up or order button. A link in the footer may not bind anyone: a US appeals court said so in Nguyen v. Barnes & Noble (2014).");
	}
	if (features.accounts && whole(input.minAge, 1, 99) === null) out.push("Enter a minimum age for accounts between 1 and 99.");
	if ((features.accounts || features.subscription) && whole(input.noticeDays, 1, 365) === null) out.push("Enter the days of notice as a number from 1 to 365.");
	if (features.sales && !clean(input.refundPage)) out.push("Write your refund policy and add its address. The Refund Policy Generator on this site makes a draft.");
	if (paid && consumer && market === "uk") out.push("UK shops must show their name, address and contact details, and most online buyers can cancel within 14 days. Your refund policy has to say how.");
	if (paid && consumer && market === "eu") out.push("EU buyers can cancel most online purchases within 14 days. EU rules that apply since 19 June 2026 also ask for a clearly marked button for it on the site.");
	if (paid && market === "india") out.push("The Consumer Protection (E-Commerce) Rules, 2020 ask you to show your legal name, address, contact details and grievance officer on the site, and they forbid pre-ticked consent boxes.");
	if (features.subscription && market === "us") out.push("California and several other states want the renewal terms next to the pay button, a separate yes to them, and a way to cancel online.");
	if (features.posts && market === "us") out.push("To be protected when a user posts somebody else's work, name a copyright agent on the site and register that agent with the US Copyright Office.");
	if (features.posts && market === "india") out.push("Under the IT Rules as changed in February 2026, most requests to remove unlawful posts must be settled within 36 hours, and intimate or impersonating images taken down within two hours.");
	if (features.posts && market === "eu") out.push("The Digital Services Act asks sites that host posts to explain in their terms how they moderate, including any automatic filter. Add what you do.");
	if (features.posts && market === "uk") out.push("If users can see each other's posts, check on Ofcom's website whether the Online Safety Act covers your site.");
	if (features.advice) out.push("The sentence about advice does not excuse wrong information. If you give advice for a living, your profession has its own rules.");
	if (!consumer) out.push("Use this version only if private people cannot buy or sign up. Its limits on liability would be unfair to consumers in the UK and the EU.");
	return out;
}

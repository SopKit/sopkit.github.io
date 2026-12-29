import { bare, clean, longDate, orGap, paragraphs, splitLines, type DateStyle } from "./draft";

export type Market = "uk" | "eu" | "india" | "us" | "other";
export type Sold = "goods" | "digital" | "services";
export type ReturnPostage = "buyer" | "seller";

export interface RefundInput {
	store: string;
	email: string;
	address: string;
	date: string;
	dateStyle: DateStyle;
	market: Market;
	sold: Record<Sold, boolean>;
	windowDays: string;
	refundDays: string;
	postage: ReturnPostage;
	opened: "unused" | "tried";
	exchanges: boolean;
	excluded: string;
	officer: string;
}

export const MARKETS: { value: Market; label: string }[] = [
	{ value: "uk", label: "United Kingdom" },
	{ value: "eu", label: "European Union" },
	{ value: "india", label: "India" },
	{ value: "us", label: "United States" },
	{ value: "other", label: "Somewhere else" },
];

function days(value: string): number | null {
	const n = Number.parseInt(value, 10);
	return Number.isFinite(n) && n >= 0 && n <= 365 ? n : null;
}

const plural = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

export function buildRefundPolicy(input: RefundInput): string {
	const store = orGap(input.store, "store name");
	const email = clean(input.email) || "[support email]";
	const window = days(input.windowDays);
	const refund = days(input.refundDays);
	const windowText = window === null ? "[number of days]" : plural(window);
	const refundText = refund === null ? "[number of days]" : plural(refund);
	const excluded = splitLines(input.excluded);
	const distance = input.market === "uk" || input.market === "eu";
	const sections: string[] = [];

	if (input.sold.goods) {
		sections.push(
			window === 0
				? `Changed your mind\nWe do not take back items because you changed your mind. Items that are faulty, damaged or not what you ordered are covered below.`
				: `Changed your mind\nYou can return an item within ${windowText} of receiving it. ${
						input.opened === "unused"
							? "It must be unused, with its tags and packaging."
							: "You may open it and try it as you would in a shop. If it comes back worn, marked or used beyond that, we may refund less."
					} Email ${email} with your order number and we will tell you where to send it${input.address ? ` (our returns address is ${bare(input.address)})` : ""}.`,
		);
		if (window !== 0) {
			sections.push(
				`Return postage\n${
					input.postage === "buyer"
						? "You pay to send back something you simply do not want. We pay when the item is faulty or we sent the wrong one."
						: "We pay for returns. We will email you a label or refund what you spent on postage."
				}${distance ? " When you cancel an online order and return everything, we also refund the standard delivery charge you paid to receive it." : ""}`,
			);
		}
	}
	sections.push(
		`Faulty, damaged or wrong items\nTell us at ${email} as soon as you notice, with a photo if you can. ${
			input.sold.goods ? "We will repair or replace the item or refund you, including any postage you paid to return it." : "We will put it right or refund you."
		} The ${window === null ? "return" : `${window}-day`} limit above does not apply to these.`,
	);
	if (input.sold.digital) {
		sections.push(
			`Downloads and digital products\n${
				distance
					? "You can cancel within 14 days if you have not started the download. If you ask us to start it at once and agree that you lose the right to cancel, a refund is due only if the product does not work or is not as described."
					: "Once a file has been downloaded or a licence key shown, we refund it only if it does not work or is not as described. Write to us first so that we can try to fix it."
			}`,
		);
	}
	if (input.sold.services) {
		sections.push(
			`Services and bookings\n${
				distance
					? "You can cancel within 14 days of booking. If you asked us to start in that time, you pay for the part already done."
					: "You can cancel before the work starts for a full refund. After that you pay for the part already done."
			}`,
		);
	}
	if (excluded.length > 0 && input.sold.goods) {
		sections.push(`What we cannot take back\nUnless they are faulty, we do not accept returns of:\n${excluded.map((item) => `- ${item}`).join("\n")}`);
	}
	if (input.exchanges && input.sold.goods) {
		sections.push("Exchanges\nFor another size or colour, return the first item for a refund and place a new order. That way your new one is not held up by the post.");
	}
	sections.push(
		`When you get your money\nWe refund the way you paid, within ${refundText} of ${input.sold.goods ? "receiving the item back" : "agreeing the refund"}. Your bank may take a few more days to show it.`,
	);
	if (input.market === "india") {
		sections.push(`Complaints\nOur grievance officer is ${orGap(input.officer, "grievance officer's name")}, ${email}. You will get an acknowledgement within 48 hours and an answer within one month.`);
	}
	sections.push("Your legal rights\nThis policy adds to the rights you have as a consumer where you live. It does not replace them.");

	return paragraphs(
		`Refund and returns policy: ${store}`,
		`Last updated: ${longDate(input.date, input.dateStyle) || "[date]"}`,
		...sections,
	);
}

/** Terms that clash with consumer law in the chosen market, with the rule in plain words. */
export function refundConflicts(input: RefundInput): string[] {
	const window = days(input.windowDays);
	const refund = days(input.refundDays);
	const out: string[] = [];
	if (window === null) out.push("Enter the return window as a number of days from 0 to 365.");
	if (refund === null) out.push("Enter the refund time as a number of days from 0 to 365.");
	if (!Object.values(input.sold).some(Boolean)) out.push("Tick at least one thing you sell.");
	const place = input.market === "uk" ? "UK" : "EU";
	if (input.market === "uk" || input.market === "eu") {
		if (input.sold.goods && window !== null && window < 14) {
			out.push(`Online buyers in the ${place} can cancel within 14 days of delivery without a reason. ${window === 0 ? "No returns" : `A ${window}-day limit`} is only possible for sales made in person.`);
		}
		if (input.sold.goods && input.opened === "unused") {
			out.push(`${place} buyers may open an online order and examine it as they would in a shop. Refusing anything without its original packaging goes too far; choose the "may be tried" wording for online sales.`);
		}
		if (input.market === "uk" && refund !== null && refund > 14) out.push("UK sellers must refund a cancelled online order within 14 days of getting the item back.");
		if (input.market === "eu" && refund !== null && refund > 14) out.push("EU sellers must refund within 14 days of the buyer cancelling, though they can wait for the item or proof of posting.");
	}
	if (input.market === "india") {
		out.push("Under the Consumer Protection (E-Commerce) Rules, 2020 a seller cannot refuse to take back goods that are defective, not as described, or late (unless force majeure caused the delay). The draft keeps to that.");
	}
	if (input.market === "us") {
		out.push("No federal law makes a US shop accept returns of items that are not faulty, but many states set rules on displaying the policy. Check your state, and show the policy before checkout.");
	}
	return out;
}

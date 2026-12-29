import { article, bare, countChars, joinWords, orGap, sentence, splitList } from "./draft";

/** Google: "Do not exceed 750 characters in the description field." */
export const GBP_LIMIT = 750;

export interface ProfileInput {
	name: string;
	kind: string;
	area: string;
	since: string;
	services: string;
	customers: string;
	difference: string;
	history: string;
	practical: string;
}

export function buildProfile(input: ProfileInput): string {
	const name = orGap(input.name, "business name");
	const kind = orGap(input.kind, "kind of business");
	const areas = splitList(input.area);
	const services = splitList(input.services);
	const customers = splitList(input.customers);
	const year = /^\d{4}$/.test(input.since.trim()) ? input.since.trim() : "";
	const plain = kind.startsWith("[") ? "a" : article(kind);
	const parts = [
		`${name} is ${plain} ${kind}${areas.length > 0 ? ` in ${joinWords(areas)}` : ""}${year ? `, open since ${year}` : ""}.`,
		services.length > 0 ? `We offer ${joinWords(services)}${customers.length > 0 ? ` for ${joinWords(customers)}` : ""}.` : customers.length > 0 ? `We work with ${joinWords(customers)}.` : "",
		sentence(input.difference),
		sentence(input.history),
		sentence(input.practical),
	];
	return parts.filter(Boolean).join(" ");
}

/** Checks taken from Google's published description rules. */
export function checkProfile(text: string): string[] {
	const out: string[] = [];
	if (/https?:|www\.|\b[a-z0-9-]+\.(com|in|co|org|net|io|shop|uk|biz|info|store)\b(?!@)/i.test(text)) {
		out.push("Remove the web address. Google does not allow links in the description; your site has its own field.");
	}
	if (/[%₹$£€]\s?\d|\d\s?%|\brs\.?\s?\d|\b(sale|discount|offer ends|special offer|cheapest|lowest price|free (delivery|gift|trial))\b/i.test(text)) {
		out.push("Remove prices, discounts and offers. Google wants the description to be about the business, and has Offer posts for deals.");
	}
	if (/(?:\+?\d[\s().-]?){9,}/.test(text)) out.push("The phone number has its own field. Use this space for what you do.");
	const shouting = (text.match(/\b\p{Lu}{4,}\b/gu) ?? []).filter((word, index, all) => all.indexOf(word) === index);
	if (shouting.length > 1) out.push(`Write these in normal letters unless they are names: ${shouting.slice(0, 4).join(", ")}.`);
	if (/([!?])\1|[★☆✅🔥✨]/u.test(text)) out.push("Drop the repeated punctuation and symbols; Google lists gimmicky characters as low-quality content.");
	const empty = text.match(/\b(best|leading|premier|number one|no\.? ?1|#1|world[- ]class|unparalleled|one[- ]stop|high[- ]quality|customer satisfaction)\b/gi) ?? [];
	if (empty.length > 0) {
		out.push(`Anyone can write this: ${[...new Set(empty.map((word) => word.toLowerCase()))].join(", ")}. Give the fact behind it instead.`);
	}
	if (countChars(text) < 150) out.push("You have plenty of room left. Add what you do most, for whom, and one thing that is different about you.");
	return out;
}

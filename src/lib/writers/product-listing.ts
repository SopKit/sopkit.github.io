import { bare, clean, countChars, joinWords, orGap, sentence, splitLines, splitList } from "./draft";

export type Shop = "own" | "amazon" | "etsy";

export interface ListingInput {
	name: string;
	brand: string;
	product: string;
	features: string;
	material: string;
	size: string;
	colour: string;
	inBox: string;
	care: string;
	buyer: string;
	notFor: string;
	shop: Shop;
}

export const TITLE_LIMITS: Record<Shop, { max: number; name: string }> = {
	own: { max: 70, name: "a page title in search results" },
	amazon: { max: 200, name: "an Amazon title" },
	etsy: { max: 140, name: "an Etsy title" },
};

export interface Feature {
	fact: string;
	why: string;
}

/** "Full-grain leather | softens with use" gives a fact and what it means for the buyer. */
export function parseFeatures(text: string): Feature[] {
	return splitLines(text).map((line) => {
		const [fact, ...rest] = line.split("|");
		return { fact: bare(fact), why: bare(rest.join("|")) };
	}).filter((feature) => feature.fact);
}

export function buildTitle(input: ListingInput): string {
	const product = orGap(input.product, "what it is");
	const name = bare(input.name);
	const brand = bare(input.brand);
	const material = bare(input.material);
	const colour = bare(input.colour);
	const size = splitList(input.size)[0] ?? "";
	if (input.shop === "amazon") return [[brand, name, product].filter(Boolean).join(" "), material, colour, size].filter(Boolean).join(", ");
	if (input.shop === "etsy") {
		// "leather Card wallet" reads wrong; words such as iPhone or USB keep their capitals.
		const noun = material && /^\p{Lu}\p{Ll}*(?:\s|$)/u.test(product) ? product.charAt(0).toLowerCase() + product.slice(1) : product;
		return [[material, noun].filter(Boolean).join(" "), colour, name].filter(Boolean).join(", ");
	}
	return [name || product, name ? product : "", brand].filter(Boolean).join(" | ");
}

export function buildListing(input: ListingInput): string {
	const features = parseFeatures(input.features);
	const subject = bare(input.name) || bare(input.product) || "[product name]";
	const product = bare(input.product);
	const buyer = bare(input.buyer);
	// The strongest fact opens the text on your own shop and Etsy; Amazon shows bullets first.
	const lead = input.shop !== "amazon" && features.length > 1 && features[0].why ? features[0] : undefined;
	const bullets = features.map((feature, index) => {
		const fact = feature.fact.charAt(0).toUpperCase() + feature.fact.slice(1);
		return index === 0 && lead ? "" : `- ${fact}${feature.why ? `: ${feature.why}` : ""}`;
	}).filter(Boolean);
	const intro = [
		bare(input.name) && product ? `${subject} is ${/^[aeiou]/i.test(product) ? "an" : "a"} ${product.charAt(0).toLowerCase()}${product.slice(1)}${buyer ? ` for ${buyer}` : ""}.` : `${sentence(subject).replace(/\.$/, "")}${buyer ? ` for ${buyer}` : ""}.`,
		lead ? sentence(`${lead.fact}: ${lead.why}`) : "",
	].filter(Boolean).join(" ");
	const specs = [
		["Material", input.material],
		["Size", input.size],
		["Colour", input.colour],
		["In the box", joinWords(splitList(input.inBox))],
		["Care", input.care],
	].filter(([, value]) => clean(value)).map(([label, value]) => `${label}: ${clean(value)}`);
	const notFor = bare(input.notFor);
	const blocks = [
		buildTitle(input),
		input.shop === "amazon" ? "" : intro,
		(bullets.length > 0 ? bullets : ["- [one fact about the product] : [what it means for the buyer]"]).join("\n"),
		input.shop === "amazon" ? intro : "",
		specs.join("\n"),
		notFor ? `Not the right choice if ${notFor.charAt(0).toLowerCase()}${notFor.slice(1)}.` : "",
	];
	return blocks.filter(Boolean).join("\n\n");
}

const EMPTY_WORDS = /\b(best|premium|perfect|amazing|stunning|must[- ]have|unique|luxurious|high[- ]quality|state[- ]of[- ]the[- ]art|elevate|game[- ]changer|revolutionary)\b/gi;

export function checkListing(text: string, shop: Shop): string[] {
	const out: string[] = [];
	const [title = ""] = text.split("\n");
	const limit = TITLE_LIMITS[shop];
	const length = countChars(title);
	if (length > limit.max) out.push(`The title is ${length} characters, ${length - limit.max} over the ${limit.max} that fit ${limit.name}.`);
	if (shop === "amazon") {
		if (/[!$?_{}^¬¦]/.test(title)) out.push("Amazon does not accept ! $ ? _ { } ^ ¬ or ¦ in a title unless they belong to the brand name.");
		const counts = new Map<string, number>();
		for (const word of title.toLowerCase().match(/\p{L}{3,}/gu) ?? []) counts.set(word, (counts.get(word) ?? 0) + 1);
		const repeated = [...counts].filter(([, n]) => n > 2).map(([word]) => word);
		if (repeated.length > 0) out.push(`Amazon allows a word twice at most in a title. Repeated more often: ${repeated.join(", ")}.`);
	}
	const empty = [...new Set((text.match(EMPTY_WORDS) ?? []).map((word) => word.toLowerCase()))];
	if (empty.length > 0) out.push(`These words describe nothing a buyer can check: ${empty.join(", ")}.`);
	return out;
}

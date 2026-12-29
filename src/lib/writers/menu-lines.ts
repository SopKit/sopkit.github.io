import { bare, joinWords, orGap, splitList } from "./draft";

export interface MenuInput {
	dish: string;
	main: string;
	method: string;
	withItems: string;
	sauce: string;
	origin: string;
	diet: string;
	allergens: string;
}

export interface MenuLine {
	style: string;
	text: string;
}

/** Three lengths of the same facts. No taste words are added that the kitchen did not supply. */
export function buildMenuLines(input: MenuInput): MenuLine[] {
	const dish = orGap(input.dish, "dish name");
	const main = bare(input.main);
	const method = bare(input.method);
	const sides = splitList(input.withItems);
	const sauce = bare(input.sauce);
	const origin = bare(input.origin);
	const diet = bare(input.diet);
	const allergens = splitList(input.allergens);
	const body = [method, origin, main].filter(Boolean).join(" ");
	const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
	const list = [body, sauce, ...sides].filter(Boolean);
	const mark = diet ? ` (${diet})` : "";
	const allergenLine = allergens.length > 0 ? ` Contains ${joinWords(allergens)}.` : "";
	const full = body
		? `${capital(body)}${sauce ? ` with ${sauce}` : ""}${sides.length > 0 ? `${sauce ? ", served with" : " with"} ${joinWords(sides)}` : ""}.`
		: list.length > 0
			? `${capital(joinWords(list))}.`
			: "[main ingredient and how it is cooked]";
	return [
		{ style: "Printed menu", text: `${dish}${mark}\n${list.length > 0 ? list.join(", ") : "[main ingredient and how it is cooked]"}` },
		{ style: "Delivery app", text: `${dish}${mark}: ${full}${allergenLine}` },
		{ style: "Reading aloud", text: `The ${dish} is ${body ? `${body}${sauce ? `, with ${sauce}` : ""}${sides.length > 0 ? `, and it comes with ${joinWords(sides)}` : ""}` : "[main ingredient and how it is cooked]"}.${allergenLine}` },
	];
}

import { bare } from "./draft";

export interface SloganInput {
	name: string;
	offer: string;
	benefit: string;
	audience: string;
	enemy: string;
}

export interface Slogan {
	pattern: string;
	text: string;
}

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Short lines built from sentence patterns. A pattern is used only when its box is filled. */
export function buildSlogans(input: SloganInput): Slogan[] {
	const name = bare(input.name);
	const offer = bare(input.offer);
	const benefit = bare(input.benefit);
	const audience = bare(input.audience);
	const enemy = bare(input.enemy);
	const out: Slogan[] = [];
	const add = (pattern: string, needs: string[], text: string) => {
		if (needs.every(Boolean)) out.push({ pattern, text });
	};
	add("Benefit as an order", [benefit], `${cap(benefit)}.`);
	add("Offer, then result", [offer, benefit], `${cap(offer)}. ${cap(benefit)}.`);
	add("Name as the answer", [benefit, name], `${cap(benefit)}. That's ${name}.`);
	add("What it removes", [offer, enemy], `${cap(offer)}, minus the ${enemy}.`);
	add("Contrast", [benefit, enemy], `${cap(benefit)}. Forget the ${enemy}.`);
	add("Less and more", [offer, enemy], `More ${offer}. Less ${enemy}.`);
	add("Made for someone", [offer, audience], `${cap(offer)} for ${audience}.`);
	add("Someone's own", [name, audience], `${name}. On the side of ${audience}.`);
	add("Plain statement", [name, offer], `${name}. Just ${offer}.`);
	return out;
}

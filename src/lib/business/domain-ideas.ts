/** Domain name ideas from one or two words, kept to labels a registrar can accept. No lookup is made. */

export const ENDINGS = ["com", "org", "net", "in", "co", "io", "app", "dev", "shop", "store", "online", "co.uk"] as const;

export const FRONT_WORDS = ["get", "try", "go", "my", "the", "hello", "use", "team"];
export const BACK_WORDS = ["hq", "app", "hub", "lab", "shop", "store", "studio", "works", "co", "online", "now", "box"];

export type NameShape = "exact" | "front" | "back" | "hyphen" | "swap";

export const SHAPES: { value: NameShape; label: string }[] = [
	{ value: "exact", label: "Your words joined" },
	{ value: "swap", label: "Words swapped" },
	{ value: "hyphen", label: "With a hyphen" },
	{ value: "front", label: "A short word in front" },
	{ value: "back", label: "A short word behind" },
];

export interface DomainIdea {
	/** The part before the ending. */
	label: string;
	shape: NameShape;
	notes: string[];
}

export interface DomainIdeas {
	words: string[];
	ideas: DomainIdea[];
	/** What the visitor should know about their entry. */
	message: string;
}

/** Words of the entry as letters and digits a plain domain label allows. */
export function domainWords(text: string): { words: string[]; dropped: string } {
	const plain = text
		.toLowerCase()
		.replace(/^\s*(?:https?:\/\/)?(?:www\.)?/, "")
		.replace(/ß/g, "ss")
		.replace(/æ/g, "ae")
		.replace(/ø/g, "o")
		.replace(/ł/g, "l")
		.normalize("NFKD")
		.replace(/\p{M}/gu, "")
		.replace(/&/g, " and ")
		.replace(/['’]/g, "");
	const dropped = [...new Set(plain.match(/[^a-z0-9\s_./,+-]/gu) ?? [])].join(" ");
	return { words: plain.split(/[^a-z0-9]+/).filter(Boolean), dropped };
}

/** RFC 1035 and RFC 5891: letters, digits and hyphens, at most 63, no hyphen at an end or in places 3 and 4. */
export function isValidLabel(label: string): boolean {
	return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label) && label.slice(2, 4) !== "--";
}

function notesFor(label: string, parts: string[]): string[] {
	const notes: string[] = [];
	if (!label.includes("-")) {
		for (let i = 1; i < parts.length; i++) {
			if (parts[i - 1].slice(-1) === parts[i][0]) {
				notes.push(`"${parts[i][0]}" twice where the words meet`);
				break;
			}
		}
	}
	return notes;
}

export function domainIdeas(text: string, shapes: readonly NameShape[], maxLength: number): DomainIdeas {
	const { words, dropped } = domainWords(text);
	if (words.length === 0) {
		return { words, ideas: [], message: text.trim() ? "Type at least one word in Latin letters or digits. Names in other scripts need a special encoding that this page does not make." : "" };
	}
	const seen = new Set<string>();
	const ideas: DomainIdea[] = [];
	const add = (shape: NameShape, parts: string[], joiner = "") => {
		const label = parts.join(joiner);
		if (!shapes.includes(shape) || seen.has(label) || label.length > maxLength || !isValidLabel(label)) return;
		seen.add(label);
		ideas.push({ label, shape, notes: notesFor(label, parts) });
	};
	add("exact", words);
	if (words.length === 2) add("swap", [words[1], words[0]]);
	if (words.length > 1) add("hyphen", words, "-");
	const has = (word: string) => words.includes(word);
	for (const front of FRONT_WORDS) if (!has(front)) add("front", [front, ...words]);
	for (const back of BACK_WORDS) if (!has(back)) add("back", [...words, back]);
	const message = dropped ? `Left out ${dropped}: a plain domain name holds only a to z, 0 to 9 and hyphens.` : "";
	return { words, ideas, message };
}

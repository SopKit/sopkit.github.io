// Pure text comparison used by scripts/audit-content-uniqueness.ts.
//
// Two pages built from one template differ only in the tool's name, route and
// numbers. A plain shingle comparison misses that, because the name breaks
// every shingle it stands in. So each document is masked first: its own name,
// id, route and key words become one placeholder and every number becomes
// another. What is left is the sentence frame, and a frame that appears in more
// than one document is shared text.

export const SHINGLE_SIZE = 6;
export const THRESHOLD = 0.4;
export const MIN_WORDS = 120;

const NAME = "§";
const NUMBER = "#";

export interface UniquenessDoc {
	/** Tool id or opportunity slug. */
	id: string;
	/** Every name the page uses for itself: registry name, H1. */
	names?: string[];
	/** Every route the page is served at. */
	routes?: string[];
	/**
	 * The separately written blocks of the page (tool text, opportunity text).
	 * Each is judged alone, so one good block cannot hide a templated one.
	 */
	blocks: string[];
}

export interface DocStats {
	words: number;
	shared: number;
}

// Words that carry grammar rather than subject. They stay in the text even when
// they are part of a tool name ("Text to Speech"), or ordinary sentences would
// be masked away.
const FUNCTION_WORDS = new Set(
	"a an the and or of to in on at by for from with without into per your my is it as not no all any vs via under over between".split(" "),
);

function words(text: string): string[] {
	return (
		text
			.toLowerCase()
			.normalize("NFKC")
			.replace(/[’‘]/g, "'")
			// "/route" and "file-name" fall apart into words here; "$1,250.50" and
			// "12%" stay one token so that they mask to one number.
			.match(/\d[\d.,:/]*\d|\d|[\p{L}\p{M}]+(?:'[\p{L}]+)?/gu) ?? []
	);
}

/** "converters", "converting" and "converted" all count as "convert". */
export function stem(word: string): string {
	if (word.length <= 4) return word.replace(/s$/, "");
	return word
		.replace(/'s$/, "")
		.replace(/(?:ies|y)$/, "i")
		.replace(/(?:ations?|ators?|ating|ated|ates?|ers?|ors?|ings?|eds?|es|s|e)$/, "")
		.replace(/([^aeiou])\1$/, "$1");
}

/**
 * Replaces everything that is specific to one tool by a placeholder. The full
 * name goes first, so "Rule of 72" and "Audio to MP3" leave one placeholder and
 * not "§ of #"; the single key words follow. Runs of placeholders collapse into
 * one, so short and long names leave the same trace.
 */
export function maskTokens(doc: Omit<UniquenessDoc, "blocks">, text: string): string[] {
	const phrases = [...(doc.names ?? []), ...(doc.routes ?? []), doc.id]
		.map(words)
		.filter((phrase) => phrase.length > 1)
		.sort((a, b) => b.length - a.length);
	const own = new Set(
		[doc.id, ...(doc.names ?? []), ...(doc.routes ?? [])]
			.flatMap(words)
			.filter((word) => !FUNCTION_WORDS.has(word) && !/^\d/.test(word))
			.map(stem),
	);

	const tokens = words(text);
	const masked: string[] = [];
	const push = (token: string) => {
		const placeholder = token === NAME || token === NUMBER;
		if (!placeholder || masked[masked.length - 1] !== token) masked.push(token);
	};
	for (let i = 0; i < tokens.length; ) {
		const phrase = phrases.find((candidate) => candidate.every((word, offset) => tokens[i + offset] === word));
		if (phrase) {
			push(NAME);
			i += phrase.length;
			continue;
		}
		const token = tokens[i++];
		push(/^\d/.test(token) ? NUMBER : own.has(stem(token)) ? NAME : token);
	}
	return masked;
}

export function shinglesOf(tokens: string[], size = SHINGLE_SIZE): Set<string> {
	const shingles = new Set<string>();
	for (let i = 0; i + size <= tokens.length; i++) {
		shingles.add(tokens.slice(i, i + size).join(" "));
	}
	return shingles;
}

/**
 * Fraction of each document's masked shingles that also occur in another
 * document; for a page of several blocks, the figure of its worst block.
 * `reference` documents are compared against but not reported: pass known
 * template text there, so a page that still uses it is caught even when it is
 * the last one left. A reference with the same id as a document is that
 * document's own earlier text and is not held against it.
 */
export function computeStats(
	docs: UniquenessDoc[],
	reference: UniquenessDoc[] = [],
): Record<string, DocStats> {
	const owners = new Map<string, Set<string>>();
	const register = (doc: UniquenessDoc): Set<string>[] =>
		doc.blocks.map((block) => {
			const set = shinglesOf(maskTokens(doc, block));
			for (const shingle of set) {
				const ids = owners.get(shingle);
				if (ids) ids.add(doc.id);
				else owners.set(shingle, new Set([doc.id]));
			}
			return set;
		});

	const blockSets = docs.map(register);
	reference.forEach(register);

	const sharedRatio = (set: Set<string>): number => {
		let shared = 0;
		for (const shingle of set) if ((owners.get(shingle)?.size ?? 0) > 1) shared++;
		return set.size ? shared / set.size : 0;
	};

	const stats: Record<string, DocStats> = {};
	docs.forEach((doc, index) => {
		stats[doc.id] = {
			words: doc.blocks.join(" ").split(/\s+/).filter(Boolean).length,
			// Three decimals keep the JSON diff readable.
			shared: Math.round(Math.max(0, ...blockSets[index].map(sharedRatio)) * 1000) / 1000,
		};
	});
	return stats;
}

export function isCurated(stats: DocStats): boolean {
	return stats.shared < THRESHOLD && stats.words >= MIN_WORDS;
}

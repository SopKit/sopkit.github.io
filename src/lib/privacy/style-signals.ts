/** Counts stock phrases and sentence lengths. It says nothing about who wrote the text. */

const PHRASES = ["delve into", "delve", "in the realm of", "it is important to note", "it's important to note", "it's worth noting", "it is worth noting", "tapestry", "ever-evolving", "ever-changing", "landscape", "leverage", "utilize", "foster", "showcase", "testament to", "paramount", "meticulously", "meticulous", "robust", "cutting-edge", "game-changer", "revolutionize", "seamless", "seamlessly", "elevate", "unlock the", "embark on", "navigate the", "in today's fast-paced world", "in today's digital age", "in conclusion", "furthermore", "moreover", "plays a crucial role", "a pivotal role", "holistic", "synergy", "underscores", "bustling", "nestled", "treasure trove", "not only"];

export interface StyleReport {
	words: number;
	sentences: number;
	averageSentence: number;
	/** Standard deviation of sentence length in words. */
	spread: number;
	shortest: number;
	longest: number;
	/** Different words as a share of all words in the first 200 words, so long and short texts compare. */
	variety: number;
	phrases: { phrase: string; count: number }[];
	marks: { start: number; end: number }[];
}

export function readStyle(text: string): StyleReport {
	const words = text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? [];
	const lengths = text
		.split(/(?<=[.!?।])["'”’)]*\s+|\n+/)
		.map((s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length)
		.filter((n) => n > 0);
	const average = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
	const spread = lengths.length > 1 ? Math.sqrt(lengths.reduce((a, b) => a + (b - average) ** 2, 0) / lengths.length) : 0;
	const marks: StyleReport["marks"] = [];
	const phrases: StyleReport["phrases"] = [];
	for (const phrase of [...PHRASES].sort((a, b) => b.length - a.length)) {
		const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${phrase.replace(/'/g, "['’]").replace(/ /g, "\\s+")}(?![\\p{L}\\p{N}])`, "giu");
		let count = 0;
		for (const m of text.matchAll(pattern)) {
			const start = m.index ?? 0;
			const end = start + m[0].length;
			if (marks.some((k) => start < k.end && end > k.start)) continue;
			marks.push({ start, end });
			count++;
		}
		if (count) phrases.push({ phrase, count });
	}
	const head = words.slice(0, 200).map((w) => w.toLowerCase());
	return {
		words: words.length,
		sentences: lengths.length,
		averageSentence: Math.round(average * 10) / 10,
		spread: Math.round(spread * 10) / 10,
		shortest: lengths.length ? Math.min(...lengths) : 0,
		longest: lengths.length ? Math.max(...lengths) : 0,
		variety: head.length ? Math.round((100 * new Set(head).size) / head.length) : 0,
		phrases: phrases.sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase)),
		marks: marks.sort((a, b) => a.start - b.start),
	};
}

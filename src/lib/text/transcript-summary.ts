/**
 * Picks the most important sentences out of a transcript by counting words. No sentence is rewritten, so nothing is
 * invented, and nothing is explained either.
 */

/** Words that say nothing about the subject. */
const COMMON = new Set(
	"a about after again all also am an and any are as at be because been before being but by can could did do does doing done down each even every few for from get gets getting go goes going gonna got had has have having he her here him his how i if in into is it its just kind know let like little look lot made make makes many may maybe me mean might more most much must my need no not now of off ok okay on one only or other our out over own people put really right said same say see she should so some something sort still such take than that the their them then there these they thing things think this those through time to too two under until up us use very want was way we well went were what when where which while who why will with would yeah yes yet you your".split(" "),
);

/** Removes numbering, times and tags of SRT and VTT files, and [00:12] or 0:12 marks at the start of a line. */
export function cleanTranscript(text: string): string {
	const lines = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
	const isSubtitle = lines.some((line) => /\d{1,2}:\d{2}[.,]\d{3}\s*-->/.test(line));
	return lines
		.map((line) => line.trim())
		.filter((line) => !line.includes("-->") && !/^(WEBVTT|NOTE|STYLE|Kind:|Language:)/.test(line) && !(isSubtitle && /^\d+$/.test(line)))
		.map((line) => line.replace(/<[^>]+>/g, "").replace(/^[[(]?\d{1,2}:\d{2}(?::\d{2})?[\])]?\s*/, ""))
		.filter((line, index, all) => line && line !== all[index - 1])
		.join(" ")
		.replace(/\s+/g, " ")
		.trim();
}

export function splitSentences(text: string): string[] {
	return (text.match(/.+?(?:[.!?…।]+["'”’)\]]*(?=\s|$)|$)/g) ?? []).map((sentence) => sentence.trim()).filter((sentence) => sentence.split(/\s+/).length > 3);
}

function words(text: string): string[] {
	const all: string[] = text.toLowerCase().match(/[\p{L}\p{M}\p{N}'’]+/gu) ?? [];
	return all.filter((word) => word.length > 2 && !COMMON.has(word));
}

/** The `count` sentences with the most frequent words of the whole text, in the order in which they were said. */
export function pickSentences(text: string, count: number): string[] {
	const sentences = splitSentences(text);
	const frequency = new Map<string, number>();
	for (const word of words(text)) frequency.set(word, (frequency.get(word) ?? 0) + 1);
	return sentences
		.map((sentence, index) => {
			const distinct = [...new Set(words(sentence))];
			const total = distinct.reduce((sum, word) => sum + (frequency.get(word) ?? 0) - 1, 0);
			// Dividing by the root of the length keeps very long sentences from winning only because they are long.
			return { sentence, index, score: total / Math.sqrt(Math.max(4, distinct.length)) };
		})
		.sort((a, b) => b.score - a.score || a.index - b.index)
		.slice(0, count)
		.sort((a, b) => a.index - b.index)
		.map(({ sentence }) => sentence);
}

/** The words that come up most, with their counts. */
export function topWords(text: string, count: number): { word: string; times: number }[] {
	const frequency = new Map<string, number>();
	for (const word of words(text)) frequency.set(word, (frequency.get(word) ?? 0) + 1);
	return [...frequency].filter(([, times]) => times > 1).sort((a, b) => b[1] - a[1]).slice(0, count).map(([word, times]) => ({ word, times }));
}

/**
 * Text and sound helpers for the speech pages: cutting a script into pieces a voice can read in one go, and cutting a
 * recording into pieces a speech model can listen to in one go.
 */

export type SpeechPiece = {
	text: string;
	/** Seconds of silence after this piece. Set at the end of a paragraph. */
	pause: number;
};

/** Silence between two paragraphs, in seconds. */
const PARAGRAPH_PAUSE = 0.4;

/** Cuts a sentence that is longer than `limit` at the last comma, else at the last space, else in the middle of a word. */
function cutLong(sentence: string, limit: number): string[] {
	const parts: string[] = [];
	let rest = sentence;
	while (rest.length > limit) {
		const head = rest.slice(0, limit + 1);
		const comma = Math.max(...[", ", "; ", ": ", " – ", " — ", "، ", "、", ","].map((mark) => head.lastIndexOf(mark)));
		const space = head.lastIndexOf(" ");
		const at = comma >= limit / 3 ? comma + 1 : space > 0 ? space : limit;
		parts.push(rest.slice(0, at).trim());
		rest = rest.slice(at).trim();
	}
	if (rest) parts.push(rest);
	return parts;
}

/** Sentences of one line. A dot inside a number or a web address does not end a sentence, because no space follows it. */
function sentences(line: string): string[] {
	return (line.match(/[\s\S]+?(?:[.!?…।؟]+["'”’»)\]]*(?=\s|$)|[。！？]+[”’」』）]*|$)/g) ?? []).map((part) => part.trim()).filter(Boolean);
}

/** Splits a script into pieces of at most `limit` characters that end where a sentence ends, whenever that is possible. */
export function splitForSpeech(script: string, limit: number): SpeechPiece[] {
	const pieces: SpeechPiece[] = [];
	for (const paragraph of script.replace(/\r\n?/g, "\n").split(/\n[^\S\n]*\n\s*/)) {
		let current = "";
		const close = () => {
			if (current) pieces.push({ text: current, pause: 0 });
			current = "";
		};
		for (const line of paragraph.split("\n")) {
			for (const sentence of sentences(line.replace(/\s+/g, " ").trim()).flatMap((part) => cutLong(part, limit))) {
				if (current && current.length + 1 + sentence.length > limit) close();
				current = current ? `${current} ${sentence}` : sentence;
			}
			// A heading or a list item often has no full stop. Ending the piece here keeps it apart from the next line.
			if (current && !/[.!?…।؟。！？:;,]["'”’»)\]」』）]*$/.test(current)) close();
		}
		close();
		const last = pieces[pieces.length - 1];
		if (last) last.pause = PARAGRAPH_PAUSE;
	}
	const last = pieces[pieces.length - 1];
	if (last) last.pause = 0;
	return pieces;
}

/** Share of the letters in a text that are not Latin, from 0 to 1. */
export function nonLatinShare(text: string): number {
	const letters = text.match(/\p{L}/gu) ?? [];
	if (!letters.length) return 0;
	return letters.filter((letter) => !/\p{Script=Latin}/u.test(letter)).length / letters.length;
}

/** Joins spoken pieces and puts the silence between them. */
export function joinSpeech(parts: { samples: Float32Array; pause: number }[], rate: number): Float32Array {
	const gaps = parts.map(({ pause }, index) => (index < parts.length - 1 ? Math.round(pause * rate) : 0));
	const joined = new Float32Array(parts.reduce((sum, { samples }, index) => sum + samples.length + gaps[index], 0));
	let position = 0;
	parts.forEach(({ samples }, index) => {
		joined.set(samples, position);
		position += samples.length + gaps[index];
	});
	return joined;
}

export type SpeechWindow = { start: number; end: number; silent: boolean };

/** Below this level (about -54 dB) a stretch counts as silence. Whisper writes invented words when it is fed silence. */
const SILENCE = 0.002;

/**
 * Cuts a recording into stretches of 20 to 28 seconds at the quietest moment in that range, because Whisper listens to
 * 30 seconds at a time and a cut in the middle of a word would lose the word.
 */
export function speechWindows(samples: Float32Array, rate: number, shortest = 20, longest = 28): SpeechWindow[] {
	const frame = Math.max(1, Math.round(rate / 10));
	const loudness = (from: number, to: number) => {
		let sum = 0;
		for (let index = from; index < to; index++) sum += samples[index] ** 2;
		return Math.sqrt(sum / Math.max(1, to - from));
	};
	const windows: SpeechWindow[] = [];
	let start = 0;
	while (start < samples.length) {
		let end = samples.length;
		if (end - start > longest * rate) {
			let quietest = Infinity;
			for (let at = start + Math.round(shortest * rate); at + frame <= start + longest * rate; at += frame) {
				const level = loudness(at, at + frame);
				if (level < quietest) {
					quietest = level;
					end = at + Math.round(frame / 2);
				}
			}
		}
		let silent = true;
		for (let at = start; at < end && silent; at += frame) silent = loudness(at, Math.min(end, at + frame)) < SILENCE;
		windows.push({ start, end, silent });
		start = end;
	}
	return windows;
}

/**
 * @file src/lib/image/meme-text.ts
 * @description Breaks a caption into lines and finds the largest letters that
 * fit. The drawing surface is passed in as a measuring function, so this is
 * pure; tested in tests/unit/meme-generator.test.ts.
 */

/** Width of `text` in letters of 1 pixel. */
export type Measure = (text: string) => number;

export interface FittedText {
	lines: string[];
	size: number;
}

/** Fills lines from the left with whole words; a word wider than the line is cut into pieces. */
export function wrapLines(text: string, widest: number, measure: Measure): string[] {
	const lines: string[] = [];
	for (const paragraph of text.split("\n")) {
		let line = "";
		for (const word of paragraph.split(/\s+/).filter(Boolean)) {
			const longer = line ? `${line} ${word}` : word;
			if (measure(longer) <= widest) {
				line = longer;
				continue;
			}
			if (line) lines.push(line);
			line = "";
			for (const letter of word) {
				if (line && measure(line + letter) > widest) {
					lines.push(line);
					line = "";
				}
				line += letter;
			}
		}
		if (line) lines.push(line);
	}
	return lines;
}

/**
 * The largest letters, up to `largest` pixels, with which `text` fits a box of
 * `width` × `height`. `lineHeight` is a multiple of the letter size.
 */
export function fitText(text: string, box: { width: number; height: number }, largest: number, measure: Measure, lineHeight = 1.1): FittedText {
	if (!text.trim()) return { lines: [], size: 0 };
	const words = text.split(/\s+/).filter(Boolean);
	const widestWord = Math.max(...words.map(measure));
	let low = 6;
	let high = Math.max(low, largest);
	const fits = (size: number) => {
		const lines = wrapLines(text, box.width / size, measure);
		return lines.length * size * lineHeight <= box.height && widestWord * size <= box.width;
	};
	if (!fits(high)) {
		while (high - low > 0.5) {
			const middle = (low + high) / 2;
			if (fits(middle)) low = middle;
			else high = middle;
		}
		high = low;
	}
	return { lines: wrapLines(text, box.width / high, measure), size: high };
}

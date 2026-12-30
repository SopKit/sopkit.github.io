/**
 * Languages of the text recognition tools. The data files come from the
 * @tesseract.js-data packages; scripts/copy-vendor-assets.mjs puts them on
 * this site. Papers in Indian languages nearly always hold English words and
 * numbers too, so those are read together with English. In a test with mixed
 * Hindi and English print that took the errors from 34% to none.
 */
export interface OcrLanguage {
	name: string;
	/** Codes of the data files, in the order in which the engine tries them. */
	codes: readonly string[];
	/** Browser languages for which this is the likely choice. */
	locale: string;
}

/** Size of each data file, for the progress bar. */
export const OCR_BYTES: Record<string, number> = {
	eng: 2_952_873, hin: 1_389_692, ben: 1_373_429, guj: 1_219_824, kan: 1_914_250, mal: 2_794_667, mar: 1_966_154, ori: 1_058_704,
	pan: 1_396_216, tam: 1_446_167, tel: 1_735_518, fra: 707_406, deu: 1_333_102, ita: 1_660_998, por: 1_392_239, spa: 2_100_190,
};

const withEnglish = (name: string, code: string, locale: string): OcrLanguage => ({ name: `${name} and English`, codes: ["eng", code], locale });
const alone = (name: string, code: string, locale: string): OcrLanguage => ({ name, codes: [code], locale });

export const OCR_LANGUAGES: readonly OcrLanguage[] = [
	alone("English", "eng", "en"),
	withEnglish("Hindi", "hin", "hi"),
	withEnglish("Bengali", "ben", "bn"),
	withEnglish("Gujarati", "guj", "gu"),
	withEnglish("Kannada", "kan", "kn"),
	withEnglish("Malayalam", "mal", "ml"),
	withEnglish("Marathi", "mar", "mr"),
	withEnglish("Odia", "ori", "or"),
	withEnglish("Punjabi", "pan", "pa"),
	withEnglish("Tamil", "tam", "ta"),
	withEnglish("Telugu", "tel", "te"),
	alone("French", "fra", "fr"),
	alone("German", "deu", "de"),
	alone("Italian", "ita", "it"),
	alone("Portuguese", "por", "pt"),
	alone("Spanish", "spa", "es"),
];

/** Data files for a choice in the language box; English when it is unknown. */
export const ocrCodes = (name: unknown): readonly string[] => (OCR_LANGUAGES.find((language) => language.name === name) ?? OCR_LANGUAGES[0]).codes;

/** The choice to start with: the language the browser is set to, or English. */
export function likelyOcrLanguage(browserLanguage = globalThis.navigator?.language ?? ""): string {
	const locale = browserLanguage.toLowerCase().split("-")[0];
	return (OCR_LANGUAGES.find((language) => language.locale === locale) ?? OCR_LANGUAGES[0]).name;
}

interface Line {
	text: string;
	confidence: number;
	bbox: { x0: number; y0: number; x1: number; y1: number };
}

interface Page {
	text: string;
	blocks?: { paragraphs: { lines: Line[] }[] }[] | null;
}

/** Whether a line lies half on top of another one that is far surer: signs above the letters, read a second time as a line of their own. */
function isEcho(line: Line, lines: readonly Line[]): boolean {
	return (
		line.confidence < 60 &&
		lines.some(
			(other) =>
				other !== line &&
				other.confidence > line.confidence + 25 &&
				Math.min(line.bbox.x1, other.bbox.x1) > Math.max(line.bbox.x0, other.bbox.x0) &&
				Math.min(line.bbox.y1, other.bbox.y1) - Math.max(line.bbox.y0, other.bbox.y0) >= (line.bbox.y1 - line.bbox.y0) / 2,
		)
	);
}

/** Takes out what the engine adds to Indian scripts: such echo lines, and an invisible joiner at the end of many words. */
export function cleanReading<T extends Page>(page: T): T {
	if (!/[\u0900-\u0d7f]/.test(page.text)) return page;
	const lines = (page.blocks ?? []).flatMap((block) => block.paragraphs.flatMap((paragraph) => paragraph.lines));
	const echoes = new Set(lines.filter((line) => isEcho(line, lines)));
	let { text } = page;
	for (const { text: echo } of echoes) text = text.replace(echo, () => "");
	const blocks = page.blocks?.map((block) => ({ ...block, paragraphs: block.paragraphs.map((paragraph) => ({ ...paragraph, lines: paragraph.lines.filter((line) => !echoes.has(line)) })) }));
	return { ...page, text: tidyLetters(text), blocks };
}

/** Malayalam letters without a vowel, which the engine writes the old way as letter, virama and joiner. */
const CHILLU: Record<string, string> = { "ണ": "ൺ", "ന": "ൻ", "ര": "ർ", "ല": "ൽ", "ള": "ൾ", "ക": "ൿ" };

/** Letters as keyboards and other programs write them, so that a search for a word finds it. */
export const tidyLetters = (text: string) => text.replace(/([ണനരലളക])\u0d4d\u200d/g, (_, letter: string) => CHILLU[letter]).replace(/\u200c(?![\u0900-\u0d7f])/g, "");

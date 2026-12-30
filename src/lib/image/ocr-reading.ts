/**
 * @file src/lib/image/ocr-reading.ts
 * @description Reads one picture with Tesseract. A straight reading comes
 * first; when the engine is unsure, the light is evened out and the page is
 * read again, and the surer of the two readings is kept. `ocrAdvice` is pure;
 * tested in tests/unit/image-ocr.test.ts.
 */

import { cleanReading } from "../ocr/languages";
import { evenLight } from "./even-light";

export interface Reading {
	text: string;
	/** Tesseract's own estimate, 0 to 100. */
	confidence: number;
}

interface Reader {
	recognize(image: HTMLCanvasElement, options?: { rotateAuto?: boolean }, output?: { text: boolean; blocks: boolean }): Promise<{ data: { text: string; confidence: number } }>;
}

/** Readings above this are kept without a second try. Clean print scored 94 or more in tests. */
const SURE = 90;
const UNSURE = 70;

export async function readPicture(reader: Reader, picture: HTMLCanvasElement): Promise<Reading> {
	const read = async (): Promise<Reading> => {
		const data = cleanReading((await reader.recognize(picture, { rotateAuto: true }, { text: true, blocks: true })).data);
		return { text: data.text.trim(), confidence: data.confidence };
	};
	const first = await read();
	if (first.confidence >= SURE) return first;
	const ctx = picture.getContext("2d", { willReadFrequently: true });
	if (!ctx) return first;
	const pixels = ctx.getImageData(0, 0, picture.width, picture.height);
	evenLight(pixels);
	ctx.putImageData(pixels, 0, 0);
	const second = await read();
	return second.text && second.confidence > first.confidence ? second : first;
}

/** What to tell the visitor about a doubtful reading; empty when the reading looks sound. */
export function ocrAdvice(text: string, confidence: number, language = "English"): string {
	if (!text) return "No text was found. Check that the writing is upright, sharp and at least 10 pixels tall.";
	if (confidence < UNSURE) {
		return `The engine was only ${Math.round(confidence)}% sure of this one, so expect wrong characters. It looked for ${language}: if the page is in another language, choose that one and run it again. Handwriting and blurred photos come out as nonsense.`;
	}
	return "";
}

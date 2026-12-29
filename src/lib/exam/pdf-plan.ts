/**
 * @file src/lib/exam/pdf-plan.ts
 * @description Page geometry and the size search for the PDF tools of the exam
 * section. No DOM access: encoding is passed in, so it can be tested.
 */

import type { Rect, Size } from "./frame";

const POINTS_PER_MM = 72 / 25.4;

export type PageChoice = "a4" | "letter" | "photo";

/** Upright paper sizes in millimetres. */
const PAPER: Record<Exclude<PageChoice, "photo">, Size> = {
	a4: { width: 210, height: 297 },
	letter: { width: 215.9, height: 279.4 },
};

/**
 * Page size and picture position in points (1/72 inch). A wide picture gets a
 * page turned sideways. "photo" makes a page as wide as A4 with the shape of
 * the picture, so no page is ever metres across.
 */
export function placeOnPage(picture: Size, choice: PageChoice, marginMm: number): { page: Size; picture: Rect } {
	const wide = picture.width > picture.height;
	const margin = marginMm * POINTS_PER_MM;
	let page: Size;
	if (choice === "photo") {
		const width = 210 * POINTS_PER_MM;
		page = { width, height: ((width - 2 * margin) * picture.height) / picture.width + 2 * margin };
	} else {
		const paper = PAPER[choice];
		page = { width: (wide ? paper.height : paper.width) * POINTS_PER_MM, height: (wide ? paper.width : paper.height) * POINTS_PER_MM };
	}
	const room = { width: page.width - 2 * margin, height: page.height - 2 * margin };
	const scale = Math.min(room.width / picture.width, room.height / picture.height);
	const width = picture.width * scale;
	const height = picture.height * scale;
	return { page, picture: { x: (page.width - width) / 2, y: (page.height - height) / 2, width, height } };
}

/** Pixels needed to show `points` at `dpi`, never more than the picture has. */
export const pixelsFor = (picture: Size, shown: Size, dpi: number): Size => {
	const scale = Math.min(1, ((shown.width / 72) * dpi) / picture.width);
	return { width: Math.max(1, Math.round(picture.width * scale)), height: Math.max(1, Math.round(picture.height * scale)) };
};

export interface Setting {
	/** Resolution step: DPI for pages, longest side for embedded pictures. */
	step: number;
	/** JPEG quality, 1 to 100. */
	quality: number;
}

/**
 * Finds the setting that keeps the most detail while `totalAt` stays within
 * `maxBytes`: the finest step that fits at `floor` quality, then the best
 * quality at that step. As a last resort the coarsest step goes down to
 * `lowest`. Null when even that is too large.
 */
export async function findSetting(
	totalAt: (setting: Setting) => Promise<number>,
	steps: number[],
	maxBytes: number,
	{ floor = 45, best = 88, lowest = 20 }: { floor?: number; best?: number; lowest?: number } = {},
): Promise<Setting | null> {
	for (const [i, step] of steps.entries()) {
		const last = i === steps.length - 1;
		let low = floor;
		let high = best;
		if ((await totalAt({ step, quality: floor })) > maxBytes) {
			if (!last) continue;
			if ((await totalAt({ step, quality: lowest })) > maxBytes) return null;
			low = lowest;
			high = floor - 1;
		} else if ((await totalAt({ step, quality: best })) <= maxBytes) {
			return { step, quality: best };
		} else {
			high = best - 1;
		}
		while (high - low > 2) {
			const middle = Math.round((low + high) / 2);
			if ((await totalAt({ step, quality: middle })) <= maxBytes) low = middle;
			else high = middle - 1;
		}
		return { step, quality: low };
	}
	return null;
}

/** Removes EXIF blocks. PDF readers ignore the turn flag in them, browsers obey it. */
export function withoutExif(jpeg: Uint8Array): Uint8Array {
	const parts: Uint8Array[] = [jpeg.subarray(0, 2)];
	let offset = 2;
	while (offset + 4 <= jpeg.length && jpeg[offset] === 0xff) {
		const marker = jpeg[offset + 1];
		if (marker === 0xda) break;
		const end = offset + 2 + ((jpeg[offset + 2] << 8) | jpeg[offset + 3]);
		if (end > jpeg.length) break;
		if (marker !== 0xe1) parts.push(jpeg.subarray(offset, end));
		offset = end;
	}
	parts.push(jpeg.subarray(offset));
	const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
	let at = 0;
	for (const part of parts) {
		out.set(part, at);
		at += part.length;
	}
	return out;
}

/** A signed PDF, such as one from DigiLocker, stops being verifiable once it is rewritten. */
export const looksSigned = (pdf: Uint8Array): boolean => new TextDecoder("latin1").decode(pdf).includes("/ByteRange");

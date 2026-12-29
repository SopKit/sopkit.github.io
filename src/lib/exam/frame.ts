/**
 * @file src/lib/exam/frame.ts
 * @description Pure geometry for framing a photo inside a fixed box, and the
 * background check. No DOM access.
 */

export interface Size {
	width: number;
	height: number;
}

export interface Rect extends Size {
	x: number;
	y: number;
}

export interface Framing {
	/** 1 shows as much of the photo as the box allows; 2 is twice as close. */
	zoom: number;
	/** 0 keeps the left edge, 1 the right edge. */
	x: number;
	/** 0 keeps the top edge, 1 the bottom edge. */
	y: number;
}

export const CENTRED: Framing = { zoom: 1, x: 0.5, y: 0.5 };
export const MAX_ZOOM = 6;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export const clampFraming = (f: Framing): Framing => ({
	zoom: clamp(f.zoom, 1, MAX_ZOOM),
	x: clamp(f.x, 0, 1),
	y: clamp(f.y, 0, 1),
});

/** The part of the photo that ends up in the box. It always has the box's shape and never leaves the photo. */
export function cropRect(source: Size, box: Size, framing: Framing): Rect {
	const { zoom, x, y } = clampFraming(framing);
	const ratio = box.width / box.height;
	const wide = source.width / source.height > ratio;
	const width = (wide ? source.height * ratio : source.width) / zoom;
	const height = (wide ? source.height : source.width / ratio) / zoom;
	return { x: (source.width - width) * x, y: (source.height - height) * y, width, height };
}

/** Framing after the picture was dragged by `dx`, `dy` box widths and heights. */
export function dragFraming(source: Size, box: Size, framing: Framing, dx: number, dy: number): Framing {
	const crop = cropRect(source, box, framing);
	const roomX = source.width - crop.width;
	const roomY = source.height - crop.height;
	return clampFraming({
		zoom: framing.zoom,
		x: roomX > 0.5 ? framing.x - (dx * crop.width) / roomX : framing.x,
		y: roomY > 0.5 ? framing.y - (dy * crop.height) / roomY : framing.y,
	});
}

/** Where a whole picture sits when it is centred in the box without cropping. `margin` is a share of the box. */
export function fitInside(source: Size, box: Size, margin = 0): Rect {
	const room = { width: box.width * (1 - 2 * margin), height: box.height * (1 - 2 * margin) };
	const scale = Math.min(room.width / source.width, room.height / source.height);
	const width = source.width * scale;
	const height = source.height * scale;
	return { x: (box.width - width) / 2, y: (box.height - height) / 2, width, height };
}

/** Grows a kept area towards the shape of the box with real picture around it, as far as the picture goes. */
export function growToShape(keep: Rect, box: Size, picture: Size): Rect {
	const shape = box.width / box.height;
	const width = Math.min(picture.width, Math.max(keep.width, keep.height * shape));
	const height = Math.min(picture.height, Math.max(keep.height, keep.width / shape));
	const between = (value: number, highest: number) => Math.min(Math.max(value, 0), Math.max(0, highest));
	return {
		x: between(keep.x - (width - keep.width) / 2, picture.width - width),
		y: between(keep.y - (height - keep.height) / 2, picture.height - height),
		width,
		height,
	};
}

/** Bounding box of everything clearly darker than the paper, with a little air around it. */
export function inkBounds(pixels: Uint8ClampedArray, width: number, height: number): Rect | null {
	const histogram = new Uint32Array(256);
	const luma = new Uint8Array(width * height);
	for (let i = 0; i < luma.length; i++) {
		const p = i * 4;
		const alpha = pixels[p + 3] / 255;
		const value = 0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2];
		luma[i] = Math.round(value * alpha + 255 * (1 - alpha));
		histogram[luma[i]]++;
	}
	// Paper is the most common tone among the lighter half.
	let paper = 255;
	for (let tone = 128; tone < 256; tone++) if (histogram[tone] > histogram[paper]) paper = tone;
	const threshold = paper - 70;
	const rows = new Uint32Array(height);
	const columns = new Uint32Array(width);
	let ink = 0;
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (luma[y * width + x] >= threshold) continue;
			rows[y]++;
			columns[x]++;
			ink++;
		}
	}
	// Nothing written, or a photo rather than a page with writing on it.
	if (ink < 20 || ink > luma.length * 0.4) return null;
	const first = (counts: Uint32Array) => counts.findIndex((n) => n > 1);
	const last = (counts: Uint32Array) => {
		for (let i = counts.length - 1; i >= 0; i--) if (counts[i] > 1) return i;
		return -1;
	};
	const left = first(columns);
	const top = first(rows);
	if (left < 0 || top < 0) return null;
	const inkWidth = last(columns) - left + 1;
	const inkHeight = last(rows) - top + 1;
	const air = Math.round(Math.max(inkWidth, inkHeight) * 0.04) + 1;
	const x = Math.max(0, left - air);
	const y = Math.max(0, top - air);
	return {
		x,
		y,
		width: Math.min(width, left + inkWidth + air) - x,
		height: Math.min(height, top + inkHeight + air) - y,
	};
}

/**
 * Turns unevenly lit paper white, in place. The paper tone is measured in a
 * grid of cells, so a shadow across one side is evened out as well. Ink keeps
 * its colour; every pixel within 12% of its local paper tone becomes white.
 */
export function whitenPaper(pixels: Uint8ClampedArray, width: number, height: number): void {
	const cell = Math.max(8, Math.round(Math.max(width, height) / 12));
	const columns = Math.ceil(width / cell);
	const rows = Math.ceil(height / cell);
	const paper = new Float32Array(columns * rows * 3);
	let brightest = 0;
	for (let row = 0; row < rows; row++) {
		for (let column = 0; column < columns; column++) {
			// 85th percentile per channel: above the ink, below stray glints.
			const histograms = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
			let count = 0;
			for (let y = row * cell; y < Math.min(height, (row + 1) * cell); y++) {
				for (let x = column * cell; x < Math.min(width, (column + 1) * cell); x++) {
					const p = (y * width + x) * 4;
					for (let c = 0; c < 3; c++) histograms[c][pixels[p + c]]++;
					count++;
				}
			}
			for (let c = 0; c < 3; c++) {
				let seen = 0;
				let tone = 0;
				while (tone < 255 && (seen += histograms[c][tone]) < count * 0.85) tone++;
				paper[(row * columns + column) * 3 + c] = tone;
				brightest = Math.max(brightest, tone);
			}
		}
	}
	// A cell that is nearly all ink must not be read as dark paper.
	for (let i = 0; i < paper.length; i++) paper[i] = Math.max(paper[i], brightest * 0.55, 1);
	const at = (row: number, column: number, c: number) =>
		paper[(Math.min(rows - 1, Math.max(0, row)) * columns + Math.min(columns - 1, Math.max(0, column))) * 3 + c];
	for (let y = 0; y < height; y++) {
		const v = y / cell - 0.5;
		const row = Math.floor(v);
		const down = v - row;
		for (let x = 0; x < width; x++) {
			const u = x / cell - 0.5;
			const column = Math.floor(u);
			const across = u - column;
			const p = (y * width + x) * 4;
			for (let c = 0; c < 3; c++) {
				const top = at(row, column, c) * (1 - across) + at(row, column + 1, c) * across;
				const bottom = at(row + 1, column, c) * (1 - across) + at(row + 1, column + 1, c) * across;
				pixels[p + c] = (pixels[p + c] / ((top * (1 - down) + bottom * down) * 0.88)) * 255;
			}
		}
	}
}

export type BackgroundVerdict = "white" | "light" | "coloured" | "dark" | "uneven";

/**
 * Judges the two top corners of a portrait, where the background normally
 * shows. A guide for the visitor, not a promise about what a portal accepts.
 */
export function judgeBackground(pixels: Uint8ClampedArray, width: number, height: number): BackgroundVerdict {
	const patchWidth = Math.max(1, Math.round(width * 0.1));
	const patchHeight = Math.max(1, Math.round(height * 0.12));
	const patch = (startX: number) => {
		const sum = [0, 0, 0];
		let squares = 0;
		let total = 0;
		const count = patchWidth * patchHeight;
		for (let y = 0; y < patchHeight; y++) {
			for (let x = startX; x < startX + patchWidth; x++) {
				const p = (y * width + x) * 4;
				for (let c = 0; c < 3; c++) sum[c] += pixels[p + c];
				const luma = (pixels[p] + pixels[p + 1] + pixels[p + 2]) / 3;
				total += luma;
				squares += luma * luma;
			}
		}
		const mean = total / count;
		return { rgb: sum.map((s) => s / count), mean, spread: Math.sqrt(Math.max(0, squares / count - mean * mean)) };
	};
	const left = patch(0);
	const right = patch(width - patchWidth);
	const mean = (left.mean + right.mean) / 2;
	if (Math.abs(left.mean - right.mean) > 35 || Math.max(left.spread, right.spread) > 28) return "uneven";
	const rgb = left.rgb.map((value, i) => (value + right.rgb[i]) / 2);
	const tint = Math.max(...rgb) - Math.min(...rgb);
	if (mean < 120) return "dark";
	if (tint > 40) return "coloured";
	return mean >= 232 && tint <= 18 ? "white" : "light";
}

export interface SheetLayout {
	columns: number;
	rows: number;
	copies: number;
	/** Photos lie on their side to fit more on the page. */
	turned: boolean;
}

/** Copies of a photo that fit on a sheet, all in mm. Tries the photo upright and turned. */
export function sheetLayout(sheet: Size, photo: Size, margin: number, gap: number): SheetLayout {
	const along = (room: number, side: number) => Math.max(0, Math.floor((room - 2 * margin + gap + 1e-6) / (side + gap)));
	const upright = { columns: along(sheet.width, photo.width), rows: along(sheet.height, photo.height) };
	const turned = { columns: along(sheet.width, photo.height), rows: along(sheet.height, photo.width) };
	const uprightCopies = upright.columns * upright.rows;
	const turnedCopies = turned.columns * turned.rows;
	return turnedCopies > uprightCopies
		? { ...turned, copies: turnedCopies, turned: true }
		: { ...upright, copies: uprightCopies, turned: false };
}

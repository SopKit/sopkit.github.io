/**
 * The small patch of flashing noise used to exercise a stuck pixel.
 *
 * WCAG 2.2 success criterion 2.3.1 estimates the area that can trigger a
 * seizure as 25% of a 341 x 256 CSS pixel block. The patch always stays below
 * that, and every pixel flashes on its own instead of the patch as a whole.
 */
export const FLASH_AREA_LIMIT = (341 * 256) / 4;
export const FLASH_SIZES = [60, 100, 140] as const;
export const FLASH_MINUTES = [10, 20, 30, 60] as const;

export interface Point {
	x: number;
	y: number;
}

/** Keeps the whole patch on the screen. */
export function clampPatch(at: Point, size: number, width: number, height: number): Point {
	return {
		x: Math.max(0, Math.min(at.x, width - size)),
		y: Math.max(0, Math.min(at.y, height - size)),
	};
}

export function patchKeyMove(key: string, fine: boolean): Point | null {
	const by = fine ? 1 : 20;
	switch (key) {
		case "ArrowLeft":
			return { x: -by, y: 0 };
		case "ArrowRight":
			return { x: by, y: 0 };
		case "ArrowUp":
			return { x: 0, y: -by };
		case "ArrowDown":
			return { x: 0, y: by };
		default:
			return null;
	}
}

/**
 * Fills RGBA pixels with random full-on or full-off red, green and blue, and
 * returns the next generator state (xorshift32; the seed must not be zero).
 */
export function fillNoise(pixels: Uint8ClampedArray, seed: number): number {
	let state = seed | 0 || 1;
	for (let i = 0; i < pixels.length; i += 4) {
		state ^= state << 13;
		state ^= state >>> 17;
		state ^= state << 5;
		pixels[i] = state & 0x100 ? 255 : 0;
		pixels[i + 1] = state & 0x200 ? 255 : 0;
		pixels[i + 2] = state & 0x400 ? 255 : 0;
		pixels[i + 3] = 255;
	}
	return state;
}

/** Minutes and seconds left, for example 9:05. */
export function clockText(seconds: number): string {
	const whole = Math.max(0, Math.ceil(seconds));
	return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

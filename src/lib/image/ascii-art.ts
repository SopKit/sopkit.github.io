/** Brightness of a picture as text. Works on plain pixel data, so it runs without a page. */

export type AsciiPage = "light" | "dark";
export type AsciiSet = "standard" | "blocks" | "fine" | "digits";

/** Each set runs from the most ink to the least. */
export const ASCII_SETS: { value: AsciiSet; label: string; ramp: string }[] = [
	{ value: "standard", label: "Ten signs: @ % # * + = - : .", ramp: "@%#*+=-:. " },
	{ value: "blocks", label: "Blocks: █ ▓ ▒ ░", ramp: "█▓▒░ " },
	{ value: "fine", label: "Fine: 21 letters and signs", ramp: "@$B%&WM#hkwZOLYzunr=. " },
	{ value: "digits", label: "Digits", ramp: "8609253471 " },
];

/** Width of one character divided by the height of one line, in the preview and in most plain-text editors. */
export const CHAR_ASPECT = 0.55;

export const asciiRows = (imageWidth: number, imageHeight: number, columns: number) => Math.max(1, Math.round((imageHeight / imageWidth) * columns * CHAR_ASPECT));

export interface AsciiOptions {
	set: AsciiSet;
	/** Colour of the page the text will be shown on. */
	page: AsciiPage;
	/** 1 leaves the picture as it is. */
	contrast: number;
	isInverted?: boolean;
}

/** `pixels` is RGBA, one pixel for each character. Transparent parts take the page colour. */
export function toAscii(pixels: ArrayLike<number>, columns: number, options: AsciiOptions): string {
	const ramp = [...(ASCII_SETS.find((s) => s.value === options.set) ?? ASCII_SETS[0]).ramp];
	const last = ramp.length - 1;
	const pageLevel = options.page === "light" ? 255 : 0;
	const lines: string[] = [];
	let line = "";
	for (let i = 0; i < pixels.length; i += 4) {
		const alpha = pixels[i + 3] / 255;
		const luma = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
		let light = (luma * alpha + pageLevel * (1 - alpha)) / 255;
		if (options.isInverted && alpha > 0) light = 1 - light;
		light = Math.min(1, Math.max(0, (light - 0.5) * options.contrast + 0.5));
		// On a light page dark parts need ink. On a dark page the signs are bright, so bright parts need them.
		line += ramp[Math.round((options.page === "light" ? light : 1 - light) * last)];
		if ((i / 4 + 1) % columns === 0) {
			lines.push(line.replace(/ +$/, ""));
			line = "";
		}
	}
	return lines.join("\n");
}

/** A shaded ball on a white ground, shown until the visitor adds a picture. */
export function samplePixels(columns: number): Uint8ClampedArray {
	const rows = asciiRows(1, 1, columns);
	const pixels = new Uint8ClampedArray(columns * rows * 4);
	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < columns; x++) {
			const dx = ((x + 0.5) / columns) * 2 - 1;
			const dy = ((y + 0.5) / rows) * 2 - 1;
			const r2 = (dx * dx + dy * dy) / 0.81;
			let value = 255;
			if (r2 < 1) value = 20 + 215 * Math.max(0, (-0.5 * dx - 0.55 * dy) / 0.9 + Math.sqrt(1 - r2) * 0.67);
			const at = (y * columns + x) * 4;
			pixels[at] = pixels[at + 1] = pixels[at + 2] = value;
			pixels[at + 3] = 255;
		}
	}
	return pixels;
}

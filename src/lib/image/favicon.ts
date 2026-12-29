/**
 * @file src/lib/image/favicon.ts
 * @description Writes a real multi-size .ico file from PNG pictures, and the
 * web app manifest and head tags that go with a favicon set. Pure; tested in
 * tests/unit/favicon-generator.test.ts.
 */

export interface IconPart {
	/** Side in pixels, 1 to 256. */
	size: number;
	png: Uint8Array;
}

/** Sizes stored inside favicon.ico: browser tab, tab on a sharp screen, and Windows shortcut. */
export const ICO_SIZES = [16, 32, 48] as const;

export const PNG_FILES = [
	{ name: "favicon-16x16.png", size: 16, use: "Browser tab" },
	{ name: "favicon-32x32.png", size: 32, use: "Tab on a sharp screen" },
	{ name: "favicon-96x96.png", size: 96, use: "Search results and shortcuts" },
	{ name: "apple-touch-icon.png", size: 180, use: "iPhone and iPad home screen" },
	{ name: "icon-192.png", size: 192, use: "Android home screen" },
	{ name: "icon-512.png", size: 512, use: "Installed web app" },
] as const;

/** An ICO file is a 6-byte header, one 16-byte entry for each picture, then the pictures. */
export function buildIco(parts: IconPart[]): Uint8Array {
	if (parts.length === 0) throw new Error("An icon file needs at least one picture.");
	for (const { size } of parts) {
		if (!Number.isInteger(size) || size < 1 || size > 256) throw new Error("Icon pictures can be 1 to 256 pixels wide.");
	}
	const listEnd = 6 + parts.length * 16;
	const out = new Uint8Array(listEnd + parts.reduce((sum, part) => sum + part.png.length, 0));
	const view = new DataView(out.buffer);
	view.setUint16(2, 1, true);
	view.setUint16(4, parts.length, true);
	let offset = listEnd;
	for (const [index, { size, png }] of parts.entries()) {
		const entry = 6 + index * 16;
		// The size fields are one byte each, so 256 is written as 0.
		out[entry] = size % 256;
		out[entry + 1] = size % 256;
		view.setUint16(entry + 4, 1, true);
		view.setUint16(entry + 6, 32, true);
		view.setUint32(entry + 8, png.length, true);
		view.setUint32(entry + 12, offset, true);
		out.set(png, offset);
		offset += png.length;
	}
	return out;
}

export function headTags({ svg }: { svg: boolean }): string {
	return [
		`<link rel="icon" href="/favicon.ico" sizes="${ICO_SIZES.map((size) => `${size}x${size}`).join(" ")}">`,
		...(svg ? ['<link rel="icon" href="/favicon.svg" type="image/svg+xml">'] : []),
		'<link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">',
		'<link rel="icon" href="/favicon-96x96.png" type="image/png" sizes="96x96">',
		'<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
		'<link rel="manifest" href="/site.webmanifest">',
	].join("\n");
}

export function webManifest(name: string, color: string): string {
	const site = name.trim() || "My site";
	return `${JSON.stringify(
		{
			name: site,
			short_name: [...site].slice(0, 12).join("").trim(),
			icons: [192, 512].map((size) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
			theme_color: color,
			background_color: color,
			display: "standalone",
		},
		null,
		2,
	)}\n`;
}

/** Where a picture goes inside a square icon: whole, centred, with `padding` percent left free on each side. */
export function fitInside(width: number, height: number, side: number, padding: number): { x: number; y: number; width: number; height: number } {
	const room = side * (1 - (2 * Math.min(40, Math.max(0, padding))) / 100);
	const scale = room / Math.max(width, height);
	return { x: (side - width * scale) / 2, y: (side - height * scale) / 2, width: width * scale, height: height * scale };
}

// The project's TypeScript library list predates Intl.Segmenter.
type GraphemeSegmenter = new (locale: undefined, options: { granularity: "grapheme" }) => { segment(text: string): Iterable<{ segment: string }> };

/** The first `count` characters as people see them, so an emoji or a Hindi syllable is not cut in half. */
export function firstCharacters(text: string, count: number): string {
	const trimmed = text.trim();
	const { Segmenter } = Intl as unknown as { Segmenter?: GraphemeSegmenter };
	if (!Segmenter) return [...trimmed].slice(0, count).join("");
	return Array.from(new Segmenter(undefined, { granularity: "grapheme" }).segment(trimmed), (part) => part.segment).slice(0, count).join("");
}

/**
 * @file src/lib/image/sprite-layout.ts
 * @description Places pictures on a sprite sheet and writes the CSS and JSON
 * that describe them. Pure; tested in tests/unit/sprite-sheet-generator.test.ts.
 */

export interface SpriteSource {
	name: string;
	width: number;
	height: number;
}
export interface SpriteFrame extends SpriteSource {
	x: number;
	y: number;
	/** CSS class, unique on the sheet. */
	className: string;
}
export interface SpriteSheet {
	width: number;
	height: number;
	cellWidth: number;
	cellHeight: number;
	frames: SpriteFrame[];
}
export interface SpriteOptions {
	columns: number;
	/** Pixels between neighbours. */
	gap: number;
	/** Longest side a picture may have; 0 keeps every picture at its own size. Pictures are never enlarged. */
	maxSide: number;
}

const unique = (wanted: string, used: Set<string>, join: string): string => {
	let name = wanted;
	for (let copy = 2; used.has(name); copy++) name = `${wanted}${join}${copy}`;
	used.add(name);
	return name;
};

const classFor = (name: string): string =>
	`sprite-${name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "image"}`;

/** Equal cells, as wide and high as the largest picture; smaller pictures sit in the middle of theirs. */
export function layoutSprites(sources: readonly SpriteSource[], { columns, gap, maxSide }: SpriteOptions): SpriteSheet {
	if (sources.length === 0) throw new Error("Choose at least one picture.");
	const sized = sources.map((source) => {
		const scale = maxSide > 0 ? Math.min(1, maxSide / Math.max(source.width, source.height)) : 1;
		return { ...source, width: Math.max(1, Math.round(source.width * scale)), height: Math.max(1, Math.round(source.height * scale)) };
	});
	const across = Math.max(1, Math.min(sources.length, Math.floor(columns) || 1));
	const cellWidth = Math.max(...sized.map((item) => item.width));
	const cellHeight = Math.max(...sized.map((item) => item.height));
	const names = new Set<string>();
	const classes = new Set<string>();
	const frames = sized.map((item, index) => ({
		...item,
		name: unique(item.name, names, "-"),
		className: unique(classFor(item.name), classes, "-"),
		x: (index % across) * (cellWidth + gap) + Math.floor((cellWidth - item.width) / 2),
		y: Math.floor(index / across) * (cellHeight + gap) + Math.floor((cellHeight - item.height) / 2),
	}));
	const rows = Math.ceil(sources.length / across);
	return { width: across * (cellWidth + gap) - gap, height: rows * (cellHeight + gap) - gap, cellWidth, cellHeight, frames };
}

export function spriteCss(sheet: SpriteSheet, image = "sprites.png"): string {
	const offset = (value: number) => (value ? `-${value}px` : "0");
	return [
		`[class^="sprite-"], [class*=" sprite-"] { display: inline-block; background: url("${image}") no-repeat; }`,
		...sheet.frames.map(
			(frame) => `.${frame.className} { width: ${frame.width}px; height: ${frame.height}px; background-position: ${offset(frame.x)} ${offset(frame.y)}; }`,
		),
	].join("\n");
}

/** The "JSON hash" layout of TexturePacker, which game libraries load directly. */
export function spriteJson(sheet: SpriteSheet, image = "sprites.png"): string {
	const frames = Object.fromEntries(
		sheet.frames.map(({ name, x, y, width: w, height: h }) => [
			name,
			{ frame: { x, y, w, h }, rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w, h }, sourceSize: { w, h } },
		]),
	);
	return JSON.stringify({ frames, meta: { image, format: "RGBA8888", size: { w: sheet.width, h: sheet.height }, scale: "1" } }, null, 2);
}

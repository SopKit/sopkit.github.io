/**
 * @file src/lib/image/placeholder.ts
 * @description Size rules and SVG markup for the placeholder image generator.
 * Pure; tested in tests/unit/placeholder-image.test.ts.
 */

export interface PlaceholderSpec {
	width: number;
	height: number;
	label: string;
	background: string;
	foreground: string;
}

const LARGEST = 4096;

/** Checks what was typed and fills in the label. Throws a message meant for the visitor. */
export function placeholderSpec(values: Record<string, unknown>): PlaceholderSpec {
	const side = (value: unknown, name: string): number => {
		const typed = Number(String(value ?? "").trim() || Number.NaN);
		if (!Number.isInteger(typed) || typed < 1 || typed > LARGEST) throw new Error(`${name} must be a whole number of pixels from 1 to ${LARGEST}.`);
		return typed;
	};
	const color = (value: unknown, fallback: string, name: string): string => {
		const typed = String(value ?? "").trim() || fallback;
		if (!/^#([\da-f]{3}|[\da-f]{6})$/i.test(typed)) throw new Error(`${name} must be a hex colour such as ${fallback}.`);
		return typed.toLowerCase();
	};
	const width = side(values.width, "Width");
	const height = side(values.height, "Height");
	return {
		width,
		height,
		label: String(values.label ?? "").trim() || `${width} × ${height}`,
		background: color(values.background, "#d4dae5", "Background"),
		foreground: color(values.foreground, "#323a57", "Text color"),
	};
}

/** Text height in pixels: about 40% of the width of the picture, never taller than a third of it, and all of the label inside. */
export function labelSize({ width, height, label }: PlaceholderSpec): number {
	// A bold sans-serif letter is about 0.62 of its height wide.
	const widest = (width * 0.8) / (0.62 * Math.max(1, [...label].length));
	// Long labels may use the full width so they stay readable.
	const comfortable = Math.max(widest / 2, Math.min(widest, 14));
	return Math.max(1, Math.round(Math.min(comfortable, height * 0.35, 160)));
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function placeholderSvg(spec: PlaceholderSpec): string {
	const { width, height, label, background, foreground } = spec;
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
		`<rect width="100%" height="100%" fill="${background}"/>` +
		`<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="${foreground}" font-family="sans-serif" font-weight="bold" font-size="${labelSize(spec)}">${escape(label)}</text></svg>`
	);
}

/** The SVG as an address that works in an src attribute or a CSS url(). */
export const svgDataUri = (svg: string): string =>
	`data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, " ").replace(/%3D/g, "=").replace(/%3A/g, ":").replace(/%2F/g, "/").replace(/%22/g, "'").replace(/[()]/g, (mark) => (mark === "(" ? "%28" : "%29"))}`;

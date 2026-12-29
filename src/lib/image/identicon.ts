/**
 * @file src/lib/image/identicon.ts
 * @description Turns any text into the same mirrored block pattern, colour and
 * initials every time. Pure; tested in tests/unit/avatar-generator.test.ts.
 */

import { firstCharacters } from "./favicon";

export type AvatarShape = "square" | "rounded" | "circle";

export interface AvatarLook {
	kind: "pattern" | "initials";
	shape: AvatarShape;
	/** Fixed colour, or empty to take it from the text. */
	color: string;
}

export const GRID = 7;

/**
 * 32-bit FNV-1a followed by the MurmurHash3 finaliser. Without the second step,
 * "user1" and "user2" differ in a few bits only and give almost the same picture.
 */
export function hashText(text: string, seed = 0): number {
	let hash = (0x811c9dc5 ^ seed) >>> 0;
	for (const byte of new TextEncoder().encode(text)) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
	hash ^= hash >>> 16;
	hash = Math.imul(hash, 0x85ebca6b) >>> 0;
	hash ^= hash >>> 13;
	hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
	return (hash ^ (hash >>> 16)) >>> 0;
}

/** Capitals and spaces at the ends do not change the avatar, so "Asha" and "asha " match. */
export const normalizeName = (name: string): string => name.trim().normalize("NFC").toLowerCase();

/** Rows of filled cells; the right half mirrors the left. */
export function patternOf(name: string): boolean[][] {
	const bits = hashText(normalizeName(name));
	const half = Math.ceil(GRID / 2);
	return Array.from({ length: GRID }, (_, row) =>
		Array.from({ length: GRID }, (_, column) => ((bits >>> (row * half + Math.min(column, GRID - 1 - column))) & 1) === 1),
	);
}

/** Contrast of white letters on a colour, by the WCAG formula. */
export function contrastWithWhite(hex: string): number {
	const [r, g, b] = [1, 3, 5].map((at) => {
		const share = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
		return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
	});
	return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

/** One of 360 hues, darkened until white letters on it are easy to read (contrast 4.5 to 1). */
export function colorOf(name: string): string {
	const hue = hashText(normalizeName(name), 0x9e3779b9) % 360;
	let lightness = 44;
	while (contrastWithWhite(hslToHex(hue, 65, lightness)) < 4.5) lightness--;
	return hslToHex(hue, 65, lightness);
}

export function hslToHex(hue: number, saturation: number, lightness: number): string {
	const s = saturation / 100;
	const l = lightness / 100;
	const a = s * Math.min(l, 1 - l);
	const part = (n: number) => {
		const k = (n + hue / 30) % 12;
		return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
			.toString(16)
			.padStart(2, "0");
	};
	return `#${part(0)}${part(8)}${part(4)}`;
}

/** First letter of the first and last word: "Asha Rani Verma" gives AV. */
export function initialsOf(name: string): string {
	// "ravi.kumar@example.com" is Ravi Kumar, not Ravi Com.
	const words = name
		.trim()
		.replace(/(\S)@\S*$/, "$1")
		.split(/[\s._-]+/)
		.filter(Boolean);
	const last = words.length > 1 ? words[words.length - 1] : "";
	return (firstCharacters(words[0] ?? "", 1) + firstCharacters(last, 1)).toUpperCase();
}

const escapeText = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The avatar as SVG markup, 100 units wide. */
export function avatarSvg(name: string, look: AvatarLook, size: number): string {
	const color = look.color || colorOf(name);
	const corner = look.shape === "circle" ? 50 : look.shape === "rounded" ? 18 : 0;
	const isPattern = look.kind === "pattern";
	const back = `<rect width="100" height="100" rx="${corner}" fill="${isPattern ? "#f1f2f5" : color}"/>`;
	let front: string;
	if (isPattern) {
		// Inside a circle the corner cells would be cut, so the pattern is drawn smaller there.
		const span = look.shape === "circle" ? 63 : 84;
		const cell = span / GRID;
		const start = (100 - span) / 2;
		const blocks = patternOf(name).flatMap((row, y) => row.map((on, x) => (on ? `M${round(start + x * cell)} ${round(start + y * cell)}h${cell}v${cell}h-${cell}z` : "")));
		front = `<path fill="${color}" d="${blocks.join("")}"/>`;
	} else {
		front = `<text x="50" y="50" dy=".36em" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" font-weight="600" font-size="42">${escapeText(initialsOf(name))}</text>`;
	}
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">${back}${front}</svg>`;
}

const round = (value: number) => Math.round(value * 100) / 100;

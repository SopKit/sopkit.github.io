import { blendDistanceInches } from "./display-metrics";

/** Units in one inch; an inch is exactly 2.54 cm. */
export const PER_INCH = { in: 1, cm: 2.54, mm: 25.4 } as const;
export type PrintUnit = keyof typeof PER_INCH;

export interface Size {
	width: number;
	height: number;
}

export const PRINT_SIZES: { id: string; label: string; unit: PrintUnit; width: number; height: number }[] = [
	{ id: "4x6", label: "4 × 6 in photo", unit: "in", width: 4, height: 6 },
	{ id: "5x7", label: "5 × 7 in photo", unit: "in", width: 5, height: 7 },
	{ id: "8x10", label: "8 × 10 in photo", unit: "in", width: 8, height: 10 },
	{ id: "a5", label: "A5 (148 × 210 mm)", unit: "mm", width: 148, height: 210 },
	{ id: "a4", label: "A4 (210 × 297 mm)", unit: "mm", width: 210, height: 297 },
	{ id: "a3", label: "A3 (297 × 420 mm)", unit: "mm", width: 297, height: 420 },
	{ id: "letter", label: "US Letter (8.5 × 11 in)", unit: "in", width: 8.5, height: 11 },
	{ id: "passport", label: "35 × 45 mm photo", unit: "mm", width: 35, height: 45 },
];

export function printSizeInches(pixels: Size, dpi: number): Size {
	return { width: pixels.width / dpi, height: pixels.height / dpi };
}

export function pixelsNeeded(print: Size, unit: PrintUnit, dpi: number): Size {
	const side = (length: number) => Math.max(1, Math.round(Number(((length / PER_INCH[unit]) * dpi).toFixed(6))));
	return { width: side(print.width), height: side(print.height) };
}

export interface PrintDensity {
	/** Picture enlarged until it covers the paper; the overhang is cut off. */
	fill: number;
	/** Picture shrunk until all of it is on the paper, with borders on two sides. */
	fit: number;
	/** True when both are the same, so nothing is cut and no border appears. */
	sameShape: boolean;
	/** True when the paper was turned to match the picture. */
	turned: boolean;
}

export function printDensity(pixels: Size, print: Size, unit: PrintUnit): PrintDensity {
	const turned = (pixels.width - pixels.height) * (print.width - print.height) < 0;
	const paper = turned ? { width: print.height, height: print.width } : print;
	const across = (pixels.width * PER_INCH[unit]) / paper.width;
	const down = (pixels.height * PER_INCH[unit]) / paper.height;
	const fill = Math.min(across, down);
	const fit = Math.max(across, down);
	return { fill, fit, sameShape: fit / fill < 1.005, turned };
}

/** Closest viewing distance, in centimeters, at which 20/20 vision no longer separates the pixels. */
export function sharpFromCm(dpi: number): number {
	return blendDistanceInches(dpi) * 2.54;
}

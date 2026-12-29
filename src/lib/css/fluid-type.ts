export interface FluidType {
	/** Font size in px at and below the narrow width. */
	minSize: number;
	/** Font size in px at and above the wide width. */
	maxSize: number;
	minWidth: number;
	maxWidth: number;
}

const tidy = (value: number, decimals: number) => Number(value.toFixed(decimals));

/** Slope in px per px of viewport width, and the size the line would have at width 0. */
export function fluidLine({ minSize, maxSize, minWidth, maxWidth }: FluidType) {
	if (!(maxWidth > minWidth)) throw new Error("The wide viewport must be wider than the narrow viewport.");
	const slope = (maxSize - minSize) / (maxWidth - minWidth);
	return { slope, intercept: minSize - slope * minWidth };
}

/** Computed font size in px at a viewport width. */
export function fluidSizeAt(type: FluidType, width: number): number {
	const { slope, intercept } = fluidLine(type);
	const low = Math.min(type.minSize, type.maxSize);
	const high = Math.max(type.minSize, type.maxSize);
	return Math.min(high, Math.max(low, intercept + slope * width));
}

export function fluidClamp(type: FluidType, unit: "rem" | "px" = "rem", root = 16): string {
	const { slope, intercept } = fluidLine(type);
	const length = (pixels: number) => `${tidy(unit === "rem" ? pixels / root : pixels, 4)}${unit}`;
	const low = Math.min(type.minSize, type.maxSize);
	const high = Math.max(type.minSize, type.maxSize);
	if (slope === 0) return length(low);
	const vw = tidy(Math.abs(slope * 100), 4);
	return `clamp(${length(low)}, ${length(intercept)} ${slope < 0 ? "-" : "+"} ${vw}vw, ${length(high)})`;
}

/**
 * Range of window widths where zooming to 500%, the most browsers offer, does not make
 * the text twice as large (WCAG 1.4.4 Resize Text). Zoom shrinks the viewport in CSS px,
 * so at 500% a window of w px renders 5 x size(w / 5). Null when the check passes everywhere.
 */
export function zoomFailure(type: FluidType): [from: number, to: number] | null {
	let from = 0;
	let to = 0;
	const last = Math.ceil(type.maxWidth * 6);
	for (let width = 200; width <= last; width++) {
		if (5 * fluidSizeAt(type, width / 5) < 2 * fluidSizeAt(type, width) - 1e-9) {
			from ||= width;
			to = width;
		}
	}
	return from ? [from, to] : null;
}

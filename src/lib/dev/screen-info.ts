/** Works out the pixels of a screen from what the browser shares. */

export interface ScreenFacts {
	/** screen.width and screen.height, in CSS pixels. */
	width: number;
	height: number;
	/** devicePixelRatio */
	ratio: number;
	/** innerWidth and outerWidth, to notice page zoom. */
	inner?: number;
	outer?: number;
	/** Chromium keeps screen.width while the page is zoomed but changes the ratio. */
	chromium?: boolean;
}

export interface ScreenReport {
	width: number;
	height: number;
	name: string;
	shape: string;
	/** 1 when no page zoom was noticed. */
	zoom: number;
	/** Device pixels for one CSS pixel, without the page zoom. */
	scale: number;
}

const NAMES: [number, number, string][] = [
	[1024, 768, "XGA"], [1280, 720, "HD, 720p"], [1280, 800, "WXGA"], [1280, 1024, "SXGA"], [1366, 768, "HD laptop panel"], [1440, 900, "WXGA+"], [1600, 900, "HD+"], [1680, 1050, "WSXGA+"],
	[1920, 1080, "Full HD, 1080p"], [1920, 1200, "WUXGA"], [2560, 1080, "ultrawide Full HD"], [2560, 1440, "QHD, 1440p"], [2560, 1600, "WQXGA"], [3440, 1440, "ultrawide QHD"], [3840, 1600, "ultrawide"], [3840, 2160, "4K UHD, 2160p"], [3840, 2400, "WQUXGA"],
	[4096, 2160, "DCI 4K"], [5120, 1440, "double QHD"], [5120, 2160, "ultrawide 5K"], [5120, 2880, "5K"], [6016, 3384, "6K"], [7680, 4320, "8K UHD"],
];
const SHAPES: [number, string][] = [[1, "1:1"], [5 / 4, "5:4"], [4 / 3, "4:3"], [3 / 2, "3:2"], [16 / 10, "16:10"], [16 / 9, "16:9"], [2, "18:9"], [19.5 / 9, "19.5:9"], [20 / 9, "20:9"], [64 / 27, "about 21:9"], [43 / 18, "about 21:9"], [32 / 9, "32:9"]];
const ZOOMS = [0.5, 0.67, 0.75, 0.8, 0.9, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3];

/** Rounding of the scaled size can be off by a pixel or two, as in 1093 × 1.25 = 1366.25. */
function known(width: number, height: number) {
	const [long, short] = [Math.max(width, height), Math.min(width, height)];
	return NAMES.find(([w, h]) => Math.abs(w - long) <= 2 && Math.abs(h - short) <= 2);
}

export function shapeOf(width: number, height: number): string {
	const ratio = Math.max(width, height) / Math.min(width, height);
	if (!Number.isFinite(ratio)) return "";
	const [near, name] = SHAPES.reduce((best, item) => (Math.abs(item[0] - ratio) < Math.abs(best[0] - ratio) ? item : best));
	return Math.abs(near - ratio) < 0.015 ? name : `${ratio.toFixed(2)}:1`;
}

export function screenReport({ width, height, ratio, inner = 0, outer = 0, chromium = false }: ScreenFacts): ScreenReport {
	const [w, h] = [width * ratio, height * ratio];
	let zoom = 1;
	if (chromium && inner > 0 && outer > 0) {
		const seen = outer / inner;
		const step = ZOOMS.find((level) => Math.abs(level - seen) / level < 0.02) ?? 1;
		// A side panel also makes the page narrower than the window, so a well-known size without the correction wins.
		if (known(w / step, h / step) || !known(w, h)) zoom = step;
	}
	const match = known(w / zoom, h / zoom);
	const isUpright = height > width;
	const size = match ? (isUpright ? [match[1], match[0]] : [match[0], match[1]]) : [Math.round(w / zoom), Math.round(h / zoom)];
	return { width: size[0], height: size[1], name: match?.[2] ?? "", shape: shapeOf(size[0], size[1]), zoom, scale: Number((ratio / zoom).toFixed(2)) };
}

/** Pixel density and viewing distance, shared by the screen and print calculators. */

const STANDARD_SIZES: [number, number, string][] = [
	[1280, 720, "HD, 720p"],
	[1920, 1080, "Full HD, 1080p"],
	[1920, 1200, "WUXGA"],
	[2048, 1080, "DCI 2K"],
	[2560, 1440, "QHD, 1440p"],
	[2560, 1600, "WQXGA"],
	[3440, 1440, "Ultrawide QHD"],
	[3840, 2160, "4K UHD, 2160p"],
	[4096, 2160, "DCI 4K"],
	[5120, 2880, "5K"],
	[7680, 4320, "8K UHD, 4320p"],
];

/** The usual name of a pixel size in either orientation. */
export function standardName(width: number, height: number): string | null {
	const long = Math.max(width, height);
	const short = Math.min(width, height);
	return STANDARD_SIZES.find(([w, h]) => w === long && h === short)?.[2] ?? null;
}

export interface DisplayMetrics {
	megapixels: number;
	ppi: number;
	/** Millimeters from one pixel to the next. */
	pitchMm: number;
	widthInches: number;
	heightInches: number;
}

export function displayMetrics(width: number, height: number, diagonalInches: number): DisplayMetrics {
	const ppi = Math.hypot(width, height) / diagonalInches;
	return {
		megapixels: (width * height) / 1e6,
		ppi,
		pitchMm: 25.4 / ppi,
		widthInches: width / ppi,
		heightInches: height / ppi,
	};
}

/**
 * Distance in inches at which one pixel covers one arcminute, the detail that
 * 20/20 vision resolves. Closer than this, single pixels can be seen.
 */
export function blendDistanceInches(pixelsPerInch: number): number {
	return 1 / (pixelsPerInch * Math.tan(Math.PI / (180 * 60)));
}

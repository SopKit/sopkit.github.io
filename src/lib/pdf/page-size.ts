const MM = 72 / 25.4;

/** Trimmed sizes in points: ISO 216 A and B series, and the common US sizes. */
const PAPERS: [string, number, number][] = [
	["A0", 841 * MM, 1189 * MM],
	["A1", 594 * MM, 841 * MM],
	["A2", 420 * MM, 594 * MM],
	["A3", 297 * MM, 420 * MM],
	["A4", 210 * MM, 297 * MM],
	["A5", 148 * MM, 210 * MM],
	["A6", 105 * MM, 148 * MM],
	["B3", 353 * MM, 500 * MM],
	["B4", 250 * MM, 353 * MM],
	["B5", 176 * MM, 250 * MM],
	["Letter", 612, 792],
	["Legal", 612, 1008],
	["Tabloid", 792, 1224],
	["Executive", 522, 756],
];

/** About 1 mm, enough for writers that round A4 to 595 × 842 pt. */
const TOLERANCE = 3;

export function paperName(width: number, height: number): string {
	const short = Math.min(width, height);
	const long = Math.max(width, height);
	return PAPERS.find(([, w, h]) => Math.abs(short - w) < TOLERANCE && Math.abs(long - h) < TOLERANCE)?.[0] ?? "Custom";
}

export function orientationName(width: number, height: number): "Square" | "Landscape" | "Portrait" {
	if (Math.abs(width - height) < 1) return "Square";
	return width > height ? "Landscape" : "Portrait";
}

export interface PageSize {
	/** Size as displayed, after rotation, in points. */
	width: number;
	height: number;
}

export function describeSize({ width, height }: PageSize): string {
	const mm = (points: number) => (points / MM).toFixed(1);
	const inches = (points: number) => (points / 72).toFixed(2);
	return [
		`${paperName(width, height)} ${orientationName(width, height)}`,
		`${mm(width)} × ${mm(height)} mm`,
		`${inches(width)} × ${inches(height)} in`,
		`${width.toFixed(2)} × ${height.toFixed(2)} pt`,
	].join(" · ");
}

/** Groups pages by displayed size, largest group first, so odd pages stand out. */
export function summariseSizes(pages: (PageSize & { page: number })[]): string[] {
	const groups = new Map<string, { size: PageSize; pages: number[] }>();
	for (const { page, width, height } of pages) {
		const key = `${Math.round(width)}x${Math.round(height)}`;
		const group = groups.get(key) ?? { size: { width, height }, pages: [] };
		group.pages.push(page);
		groups.set(key, group);
	}
	return [...groups.values()]
		.sort((a, b) => b.pages.length - a.pages.length || a.pages[0] - b.pages[0])
		.map(({ size, pages: list }) => {
			const { width, height } = size;
			const label = `${paperName(width, height)} ${orientationName(width, height)}, ${(width / MM).toFixed(1)} × ${(height / MM).toFixed(1)} mm`;
			return `${list.length} × ${label} (${list.length === 1 ? "page" : "pages"} ${compactRanges(list)})`;
		});
}

export function compactRanges(numbers: number[]): string {
	const sorted = [...new Set(numbers)].sort((a, b) => a - b);
	const parts: string[] = [];
	for (let start = 0; start < sorted.length; ) {
		let end = start;
		while (end + 1 < sorted.length && sorted[end + 1] === sorted[end] + 1) end++;
		parts.push(end === start ? `${sorted[start]}` : `${sorted[start]}-${sorted[end]}`);
		start = end + 1;
	}
	return parts.join(", ");
}

export interface PdfBox {
	x: number;
	y: number;
	width: number;
	height: number;
}

/** The part a reader shows: the crop box, clipped to the media box. */
export function visibleBox(media: PdfBox, crop: PdfBox): PdfBox {
	const x = Math.max(media.x, crop.x);
	const y = Math.max(media.y, crop.y);
	const width = Math.min(media.x + media.width, crop.x + crop.width) - x;
	const height = Math.min(media.y + media.height, crop.y + crop.height) - y;
	return width > 0 && height > 0 ? { x, y, width, height } : media;
}

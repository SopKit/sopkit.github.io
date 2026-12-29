/** Columns and rows for N-up printing. Portrait sheets stack, landscape sheets go side by side. */
export function nUpGrid(count: number, orientation: string): { columns: number; rows: number } {
	const wide = ({ 2: [2, 1], 4: [2, 2], 6: [3, 2], 9: [3, 3], 16: [4, 4] } as Record<number, [number, number]>)[count];
	if (!wide) throw new Error("Choose 2, 4, 6, 9 or 16 pages per sheet.");
	const [longSide, shortSide] = wide;
	return orientation === "Portrait"
		? { columns: shortSide, rows: longSide }
		: { columns: longSide, rows: shortSide };
}

export interface ScanSide {
	side: "front" | "back";
	/** Zero-based page index inside the fronts or the backs. */
	index: number;
	/** One-based sheet of paper this side belongs to. */
	sheet: number;
}

/** Order of front and back scans: front 1, back 1, front 2, back 2 and so on. */
export function duplexOrder(fronts: number, backs: number, reverseBacks: boolean): ScanSide[] {
	const order: ScanSide[] = [];
	for (let sheet = 1; sheet <= Math.max(fronts, backs); sheet++) {
		if (sheet <= fronts) order.push({ side: "front", index: sheet - 1, sheet });
		if (sheet <= backs) order.push({ side: "back", index: reverseBacks ? backs - sheet : sheet - 1, sheet });
	}
	return order;
}

/** Splits one combined scan into fronts then backs. An odd page count gives the extra page to the fronts. */
export function splitCombinedScan(pages: number): { fronts: number; backs: number } {
	const fronts = Math.ceil(pages / 2);
	return { fronts, backs: pages - fronts };
}

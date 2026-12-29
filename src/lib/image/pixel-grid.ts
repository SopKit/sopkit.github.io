/**
 * @file src/lib/image/pixel-grid.ts
 * @description The drawing behind the pixel art maker: a square of cells, each
 * a hex colour or null for see-through. Every function returns a new grid.
 * Pure; tested in tests/unit/pixel-art-maker.test.ts.
 */

export type Cell = string | null;
export interface PixelGrid {
	side: number;
	/** Row by row from the top left. */
	cells: Cell[];
}
export interface Spot {
	x: number;
	y: number;
}

export const emptyGrid = (side: number): PixelGrid => ({ side, cells: Array.from({ length: side * side }, () => null) });

export const isInside = ({ side }: PixelGrid, { x, y }: Spot): boolean => x >= 0 && y >= 0 && x < side && y < side;

export function paint(grid: PixelGrid, spots: Spot[], color: Cell): PixelGrid {
	const cells = [...grid.cells];
	for (const spot of spots) if (isInside(grid, spot)) cells[spot.y * grid.side + spot.x] = color;
	return { ...grid, cells };
}

/** Every cell on the straight line between two, so a fast stroke leaves no gaps. */
export function lineBetween(from: Spot, to: Spot): Spot[] {
	const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));
	return Array.from({ length: steps + 1 }, (_, i) => ({
		x: Math.round(from.x + ((to.x - from.x) * i) / Math.max(1, steps)),
		y: Math.round(from.y + ((to.y - from.y) * i) / Math.max(1, steps)),
	}));
}

/** Recolours the area of one colour around `start`, joined up, down, left and right but not across corners. */
export function fillArea(grid: PixelGrid, start: Spot, color: Cell): PixelGrid {
	const { side } = grid;
	if (!isInside(grid, start)) return grid;
	const old = grid.cells[start.y * side + start.x];
	if (old === color) return grid;
	const cells = [...grid.cells];
	const waiting = [start];
	while (waiting.length > 0) {
		const { x, y } = waiting.pop() as Spot;
		if (!isInside(grid, { x, y }) || cells[y * side + x] !== old) continue;
		cells[y * side + x] = color;
		waiting.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
	}
	return { side, cells };
}

/** Keeps the drawing in the middle when the canvas grows or shrinks; what no longer fits is cut off. */
export function resizeGrid(grid: PixelGrid, side: number): PixelGrid {
	const shift = Math.floor((side - grid.side) / 2);
	return {
		side,
		cells: Array.from({ length: side * side }, (_, i) => {
			const spot = { x: (i % side) - shift, y: Math.floor(i / side) - shift };
			return isInside(grid, spot) ? grid.cells[spot.y * grid.side + spot.x] : null;
		}),
	};
}

/** The cell under a pointer, whatever size the drawing has on screen. */
export function spotAt(pointer: Spot, box: { left: number; top: number; width: number; height: number }, side: number): Spot {
	return { x: Math.floor(((pointer.x - box.left) / box.width) * side), y: Math.floor(((pointer.y - box.top) / box.height) * side) };
}

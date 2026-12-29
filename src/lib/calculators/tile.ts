import { ceilCount } from "./building";

export interface TileJob {
	/** All lengths in one unit. */
	length: number;
	width: number;
	/** Area inside the rectangle that gets no tile. */
	leaveOut: number;
	tileLength: number;
	tileWidth: number;
	gap: number;
	extraPercent: number;
}

export interface TileEstimate {
	area: number;
	/** Tiles by area, before the extra. */
	exact: number;
	toBuy: number;
	/** Straight grid starting with a whole tile in one corner. */
	columns: number;
	rows: number;
	gridTiles: number;
	wholeTiles: number;
}

export function estimateTiles(job: TileJob): TileEstimate {
	const { length, width, gap } = job;
	const area = Math.max(0, length * width - job.leaveOut);
	const stepL = job.tileLength + gap;
	const stepW = job.tileWidth + gap;
	const exact = area / (stepL * stepW);
	// n tiles with n-1 gaps have to reach across, so the last gap is not needed.
	const columns = ceilCount((length + gap) / stepL);
	const rows = ceilCount((width + gap) / stepW);
	const floorCount = (v: number) => Math.floor(Number(v.toPrecision(12)));
	return {
		area,
		exact,
		toBuy: ceilCount(exact * (1 + job.extraPercent / 100)),
		columns,
		rows,
		gridTiles: columns * rows,
		wholeTiles: floorCount((length + gap) / stepL) * floorCount((width + gap) / stepW),
	};
}

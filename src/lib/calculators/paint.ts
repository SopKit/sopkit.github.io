import { ceilCount } from "./building";

export interface PaintJob {
	/** Sizes in feet with coverage in sq ft per gallon, or metres with m² per litre. */
	length: number;
	width: number;
	height: number;
	includeCeiling: boolean;
	doors: number;
	doorArea: number;
	windows: number;
	windowArea: number;
	coats: number;
	coverage: number;
	canSize: number;
}

export interface PaintEstimate {
	walls: number;
	openings: number;
	ceiling: number;
	/** Area painted in one coat. */
	area: number;
	/** Gallons or litres for all coats. */
	volume: number;
	cans: number;
}

export function estimatePaint(job: PaintJob): PaintEstimate {
	const walls = 2 * (job.length + job.width) * job.height;
	const openings = Math.min(walls, job.doors * job.doorArea + job.windows * job.windowArea);
	const ceiling = job.includeCeiling ? job.length * job.width : 0;
	const area = walls - openings + ceiling;
	const volume = (area * job.coats) / job.coverage;
	return { walls, openings, ceiling, area, volume, cans: ceilCount(volume / job.canSize) };
}

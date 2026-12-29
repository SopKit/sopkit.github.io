import { ceilCount } from "./building";

export interface BrickSize {
	id: string;
	label: string;
	/** Real sizes in millimetres, without mortar. */
	length: number;
	width: number;
	height: number;
	joint: number;
}

const IN = 25.4;

export const BRICK_SIZES: BrickSize[] = [
	{ id: "us-modular", label: "US modular, 7 5/8 × 3 5/8 × 2 1/4 in", length: 7.625 * IN, width: 3.625 * IN, height: 2.25 * IN, joint: 0.375 * IN },
	{ id: "us-standard", label: "US standard, 8 × 3 5/8 × 2 1/4 in", length: 8 * IN, width: 3.625 * IN, height: 2.25 * IN, joint: 0.375 * IN },
	{ id: "uk", label: "UK standard, 215 × 102.5 × 65 mm", length: 215, width: 102.5, height: 65, joint: 10 },
	{ id: "in-modular", label: "India modular, 190 × 90 × 90 mm", length: 190, width: 90, height: 90, joint: 10 },
	{ id: "in-traditional", label: "India traditional, 230 × 110 × 70 mm", length: 230, width: 110, height: 70, joint: 10 },
];

export interface BrickJob {
	/** Wall face after openings, in square metres. */
	netArea: number;
	/** Brick and joint in metres. */
	length: number;
	width: number;
	height: number;
	joint: number;
	/** 1 = half-brick (one layer), 2 = one-brick wall, 3 = one and a half. */
	layers: number;
	brickExtraPercent: number;
	mortarExtraPercent: number;
	/** Sand parts to one part cement. */
	sandParts: number;
}

export interface BrickEstimate {
	bricksPerSquareMetre: number;
	laid: number;
	toBuy: number;
	thickness: number;
	/** Wet mortar in the joints, and the same with the extra. */
	mortarInWall: number;
	mortar: number;
	cementKg: number;
	sandVolume: number;
}

/** Dry cement and sand shrink when wetted; 1.33 is the usual allowance for mortar. */
export const MORTAR_DRY_FACTOR = 1.33;
/** Loose ordinary Portland cement, IS 875 Part 1. */
export const CEMENT_KG_PER_M3 = 1440;

export function estimateBricks(job: BrickJob): BrickEstimate {
	const { netArea, length, width, height, joint, layers } = job;
	const perLayer = 1 / ((length + joint) * (height + joint));
	const bricksPerSquareMetre = perLayer * layers;
	const laidExact = netArea * bricksPerSquareMetre;
	const thickness = layers * width + (layers - 1) * joint;
	const mortarInWall = Math.max(0, netArea * thickness - laidExact * length * width * height);
	const mortar = mortarInWall * (1 + job.mortarExtraPercent / 100);
	const dry = mortar * MORTAR_DRY_FACTOR;
	return {
		bricksPerSquareMetre,
		laid: ceilCount(laidExact),
		toBuy: ceilCount(laidExact * (1 + job.brickExtraPercent / 100)),
		thickness,
		mortarInWall,
		mortar,
		cementKg: (dry / (1 + job.sandParts)) * CEMENT_KG_PER_M3,
		sandVolume: (dry * job.sandParts) / (1 + job.sandParts),
	};
}

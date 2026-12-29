import { abs, cmp, div, mul, rat, roundTo, sub, toNumber, truncate, type Rational } from "./rational";

export const COMMON_RATIOS: { name: string; w: number; h: number; use: string }[] = [
	{ name: "16:9", w: 16, h: 9, use: "HD and 4K video, most monitors" },
	{ name: "9:16", w: 9, h: 16, use: "Vertical phone video" },
	{ name: "1:1", w: 1, h: 1, use: "Square posts and avatars" },
	{ name: "4:5", w: 4, h: 5, use: "Portrait feed photos, 8 × 10 prints" },
	{ name: "4:3", w: 4, h: 3, use: "Most phone photos, older screens" },
	{ name: "3:2", w: 3, h: 2, use: "Full-frame cameras, 4 × 6 prints" },
	{ name: "16:10", w: 16, h: 10, use: "Many laptops" },
	{ name: "21:9", w: 64, h: 27, use: "Ultrawide monitors (really 64:27 or close to it)" },
];

export interface RatioInfo {
	/** Lowest whole-number terms, such as 16:9 or 683:384. */
	reduced: string;
	/** Width divided by height. */
	decimal: number;
	/** The everyday ratio this one is, or is nearly. */
	near: { name: string; percentOff: number } | null;
}

export function describeRatio(width: Rational, height: Rational): RatioInfo {
	const ratio = div(width, height);
	let near: RatioInfo["near"] = null;
	let best: Rational | null = null;
	for (const common of COMMON_RATIOS) {
		for (const [w, h, name] of [[common.w, common.h, common.name], [common.h, common.w, common.name.split(":").reverse().join(":")]] as const) {
			const target = rat(w, h);
			const off = abs(div(sub(ratio, target), target));
			if (cmp(off, rat(3, 100)) <= 0 && (!best || cmp(off, best) < 0)) {
				best = off;
				near = { name, percentOff: toNumber(off) * 100 };
			}
		}
	}
	return { reduced: `${ratio.n}:${ratio.d}`, decimal: toNumber(ratio), near };
}

export interface ScaledSide {
	exact: Rational;
	/** Nearest whole pixel. */
	whole: bigint;
	/** Nearest even number, which common video formats need. */
	even: bigint;
}

function side(exact: Rational): ScaledSide {
	const whole = truncate(roundTo(exact, 0));
	const even = truncate(roundTo(div(exact, rat(2)), 0)) * 2n;
	return { exact, whole: whole < 1n ? 1n : whole, even: even < 2n ? 2n : even };
}

/** The missing side when the other one is set and the shape must not change. */
export function matchingSide(width: Rational, height: Rational, known: Rational, knownIs: "width" | "height"): ScaledSide {
	return side(knownIs === "width" ? div(mul(known, height), width) : div(mul(known, width), height));
}

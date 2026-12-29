import { clampWpm } from "./timing";

export interface PrompterSettings {
	wpm: number;
	/** Pixels. */
	fontSize: number;
	lineHeight: number;
	/** Empty space on each side, % of the width. */
	margin: number;
	/** Reading line, % from the top. */
	marker: number;
	showMarker: boolean;
	mirrorX: boolean;
	mirrorY: boolean;
	countdown: number;
	textColor: string;
	backgroundColor: string;
	/** Move a line at a time instead of gliding. */
	stepped: boolean;
}

export const DEFAULT_SETTINGS: PrompterSettings = {
	wpm: 130,
	fontSize: 48,
	lineHeight: 1.4,
	margin: 6,
	marker: 35,
	showMarker: true,
	mirrorX: false,
	mirrorY: false,
	countdown: 3,
	textColor: "#ffffff",
	backgroundColor: "#000000",
	stepped: false,
};

export const LIMITS = {
	fontSize: [18, 160],
	lineHeight: [1, 2.4],
	margin: [0, 35],
	marker: [10, 80],
} as const;

export const COUNTDOWNS = [0, 3, 5, 10];

const HEX = /^#[0-9a-f]{6}$/i;

/** Saved settings may be old or edited by hand: keep what is valid, default the rest. */
export function readSettings(value: unknown): PrompterSettings {
	const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
	const d = DEFAULT_SETTINGS;
	const num = (key: keyof typeof LIMITS) => {
		const n = v[key];
		const [min, max] = LIMITS[key];
		return typeof n === "number" && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d[key];
	};
	const bool = (key: "showMarker" | "mirrorX" | "mirrorY" | "stepped") => (typeof v[key] === "boolean" ? (v[key] as boolean) : d[key]);
	const hex = (key: "textColor" | "backgroundColor") => (typeof v[key] === "string" && HEX.test(v[key] as string) ? (v[key] as string) : d[key]);
	return {
		wpm: typeof v.wpm === "number" ? clampWpm(v.wpm) : d.wpm,
		fontSize: num("fontSize"),
		lineHeight: num("lineHeight"),
		margin: num("margin"),
		marker: num("marker"),
		showMarker: bool("showMarker"),
		mirrorX: bool("mirrorX"),
		mirrorY: bool("mirrorY"),
		countdown: COUNTDOWNS.includes(v.countdown as number) ? (v.countdown as number) : d.countdown,
		textColor: hex("textColor"),
		backgroundColor: hex("backgroundColor"),
		stepped: bool("stepped"),
	};
}

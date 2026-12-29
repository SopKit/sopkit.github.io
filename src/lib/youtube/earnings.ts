/**
 * What a number of YouTube views may bring in, always as a range.
 *
 * Shares: 55% of watch page ad revenue and 45% of the revenue allocated to Shorts creators
 * (https://support.google.com/youtube/answer/72902). RPM and playback-based CPM as defined in
 * https://support.google.com/youtube/answer/9314357.
 */

export const WATCH_PAGE_SHARE = 0.55;

export type Period = "day" | "month" | "once";

/** 10,000 or 10 000 or 25k or 1.5M. Null when it is not a number. */
export function parseAmount(value: string): number | null {
	const text = value.trim().toLowerCase().replace(/[\s,_\u00a0\u202f]/g, "");
	const match = /^(\d+(?:\.\d+)?|\.\d+)([kmb])?$/.exec(text);
	if (!match) return null;
	const scale = { k: 1e3, m: 1e6, b: 1e9 }[match[2] ?? ""] ?? 1;
	const amount = Number(match[1]) * scale;
	return Number.isFinite(amount) ? amount : null;
}

/** RPM an advertiser price leads to: only plays with an ad pay, and YouTube keeps 45%. */
export function rpmFromCpm(playbackCpm: number, monetisedPercent: number): number {
	return playbackCpm * (monetisedPercent / 100) * WATCH_PAGE_SHARE;
}

export interface Range {
	low: number;
	high: number;
}

export interface Earnings {
	perDay: Range | null;
	perMonth: Range | null;
	perYear: Range | null;
	/** Only for a fixed number of views, such as one video. */
	once: Range | null;
}

const forViews = (views: number, rpm: Range): Range => ({ low: (views / 1000) * rpm.low, high: (views / 1000) * rpm.high });

export function estimateEarnings(views: number, period: Period, rpm: Range): Earnings {
	if (period === "once") return { perDay: null, perMonth: null, perYear: null, once: forViews(views, rpm) };
	// A month is a twelfth of a 365-day year in both directions, so the three figures agree.
	const yearly = period === "day" ? views * 365 : views * 12;
	return { perDay: forViews(yearly / 365, rpm), perMonth: forViews(yearly / 12, rpm), perYear: forViews(yearly, rpm), once: null };
}

/** Views a month needed to reach a goal, best case first. Null when the RPM is zero. */
export function viewsForGoal(goal: number, rpm: Range): Range | null {
	if (rpm.low <= 0 || rpm.high <= 0) return null;
	return { low: Math.ceil((goal / rpm.high) * 1000), high: Math.ceil((goal / rpm.low) * 1000) };
}

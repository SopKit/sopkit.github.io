/** Clip times as the media server accepts them: 90, 90.5, 1:30 or 1:02:03. */

/** The time in seconds, or null when the server would refuse the text. */
export function clipSeconds(text: string): number | null {
	const time = text.trim();
	if (!/^(?:\d{1,2}:)?[0-5]?\d:[0-5]\d(?:\.\d{1,3})?$|^\d{1,5}(?:\.\d{1,3})?$/.test(time)) return null;
	return time.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);
}

/** What is wrong with a clip, or null when it can be cut. Empty fields mean the start and the end of the video. */
export function clipProblem(start: string, end: string, duration: number | null | undefined): string | null {
	const from = start.trim() ? clipSeconds(start) : 0;
	const to = end.trim() ? clipSeconds(end) : Number.POSITIVE_INFINITY;
	if (from === null || to === null) return `Write the ${from === null ? "start" : "end"} of the clip as 90, 1:30 or 1:02:03.`;
	if (from >= to) return "The clip ends before it starts. Change one of the two times.";
	if (duration && from >= duration) return "The clip starts after the end of the video.";
	return null;
}

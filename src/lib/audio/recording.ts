/** 75 becomes "1:15" and 3675 becomes "1:01:15". */
export function formatClock(seconds: number): string {
	const whole = Math.max(0, Math.floor(seconds));
	const hours = Math.floor(whole / 3600), minutes = Math.floor(whole / 60) % 60;
	const tail = String(whole % 60).padStart(2, "0");
	return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${tail}` : `${minutes}:${tail}`;
}

/** A file name that sorts by time: recording-2026-03-05-0907-04. */
export function recordingName(date: Date): string {
	const two = (value: number) => String(value).padStart(2, "0");
	return `recording-${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}-${two(date.getHours())}${two(date.getMinutes())}-${two(date.getSeconds())}`;
}

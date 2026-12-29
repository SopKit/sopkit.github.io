/** The tone that glides between two frequencies. */

export interface Sweep {
	start: number;
	end: number;
	/** Seconds. */
	duration: number;
	linear: boolean;
}

export function checkSweep({ start, end, duration }: Sweep): string {
	if (![start, end].every((hz) => hz >= 1 && hz <= 20000)) return "Enter start and end frequencies from 1 to 20,000 Hz.";
	if (!(duration >= 0.5 && duration <= 120)) return "Enter a duration from 0.5 to 120 seconds.";
	return "";
}

const isLinear = (sweep: Sweep) => sweep.linear || Math.abs(Math.log(sweep.end / sweep.start)) < 1e-7;

/** The frequency heard at a moment. */
export function sweepHz(sweep: Sweep, time: number): number {
	const { start, end, duration } = sweep;
	return isLinear(sweep) ? start + ((end - start) * time) / duration : start * (end / start) ** (time / duration);
}

/** Waves completed up to a moment: the integral of the frequency, so the pitch glides without steps. */
export function sweepCycles(sweep: Sweep, time: number): number {
	const { start, end, duration } = sweep;
	if (isLinear(sweep)) return start * time + ((end - start) * time * time) / (2 * duration);
	const ratio = Math.log(end / start);
	return (start * duration * Math.expm1((ratio * time) / duration)) / ratio;
}

/** A table of moments and frequencies, to read back the pitch at which something rattled or went quiet. */
export function sweepTable(sweep: Sweep, rows = 10): string {
	const clock = (time: number) => `${Math.floor(time / 60)}:${(time % 60).toFixed(1).padStart(4, "0")}`;
	return Array.from({ length: rows + 1 }, (_, i) => {
		const time = (sweep.duration * i) / rows;
		return `${clock(time)}   ${Math.round(sweepHz(sweep, time)).toLocaleString("en-US")} Hz`;
	}).join("\n");
}

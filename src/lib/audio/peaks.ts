/** Outline of a waveform as an SVG path in a box of `columns` by 100, with silence at 50. */
export function waveformPath(channels: Float32Array[], columns: number): string {
	const length = channels[0].length;
	const top: string[] = [], bottom: string[] = [];
	for (let column = 0; column < columns; column++) {
		const from = Math.floor((column * length) / columns), to = Math.max(from + 1, Math.floor(((column + 1) * length) / columns));
		// Reading every sample of a long file is slow and changes nothing you can see at this size.
		const skip = Math.max(1, Math.floor((to - from) / 400));
		let low = 0, high = 0;
		for (const channel of channels) {
			for (let index = from; index < to && index < length; index += skip) {
				if (channel[index] < low) low = channel[index];
				else if (channel[index] > high) high = channel[index];
			}
		}
		top.push(`${column} ${(50 - Math.min(1, high) * 48 - 0.4).toFixed(1)}`);
		bottom.push(`${column} ${(50 - Math.max(-1, low) * 48 + 0.4).toFixed(1)}`);
	}
	return `M${top.join("L")}L${bottom.reverse().join("L")}Z`;
}

/** 83.456 becomes "1:23.46" and 5 becomes "0:05.00". */
export function preciseClock(seconds: number): string {
	const hundredths = Math.round(seconds * 100), minutes = Math.floor(hundredths / 6000);
	return `${minutes}:${((hundredths - minutes * 6000) / 100).toFixed(2).padStart(5, "0")}`;
}

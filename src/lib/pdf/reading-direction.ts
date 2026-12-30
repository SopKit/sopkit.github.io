type Matrix = ArrayLike<number>;

/**
 * The extra clockwise turn that makes most of the text on a page run from left
 * to right. Wide tables are often printed sideways on an upright page, and some
 * programs set a page rotation that does not match its text. Zero when at least
 * half of the letters already read normally.
 */
export function turnToRead(items: readonly { str?: string; transform?: Matrix }[], view: Matrix): 0 | 90 | 180 | 270 {
	const letters = { 0: 0, 90: 0, 180: 0, 270: 0 };
	for (const { str, transform } of items) {
		const count = str?.trim().length ?? 0;
		if (!count || !transform) continue;
		// The direction in which the text runs on the shown page, where y points down.
		const right = view[0] * transform[0] + view[2] * transform[1];
		const down = view[1] * transform[0] + view[3] * transform[1];
		if (Math.abs(down) <= Math.abs(right) * 0.2) letters[right > 0 ? 0 : 180] += count;
		else if (Math.abs(right) <= Math.abs(down) * 0.2) letters[down > 0 ? 270 : 90] += count;
	}
	const total = letters[0] + letters[90] + letters[180] + letters[270];
	return ([90, 180, 270] as const).find((turn) => letters[turn] > total / 2) ?? 0;
}

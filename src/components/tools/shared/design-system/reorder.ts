/** A copy of the list with one item moved to another position. Out-of-range moves change nothing. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
	const next = [...items];
	if (from === to || from < 0 || to < 0 || from >= next.length || to >= next.length) return next;
	const [item] = next.splice(from, 1);
	next.splice(to, 0, item);
	return next;
}

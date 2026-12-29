/** Reads the text of an IP address. Nothing here contacts another host, so every tool may import it. */

export function parseIPv4(raw: string): number[] | null {
	const parts = raw.trim().split(".");
	if (parts.length !== 4 || !parts.every((p) => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255)) return null;
	return parts.map(Number);
}

/** The eight 16-bit groups of an IPv6 address. */
export function parseIPv6(raw: string): number[] | null {
	let text = raw.trim().replace(/^\[|\]$/g, "").replace(/%.*$/, "").toLowerCase();
	const tail = /^(.*:)(\d+\.\d+\.\d+\.\d+)$/.exec(text);
	if (tail) {
		const v4 = parseIPv4(tail[2]);
		if (!v4) return null;
		text = `${tail[1]}${((v4[0] << 8) | v4[1]).toString(16)}:${((v4[2] << 8) | v4[3]).toString(16)}`;
	}
	const halves = text.split("::");
	if (halves.length > 2) return null;
	const read = (half: string) => (half === "" ? [] : half.split(":"));
	const [head, rest] = [read(halves[0]), halves.length === 2 ? read(halves[1]) : []];
	const missing = 8 - head.length - rest.length;
	if (halves.length === 2 ? missing < 1 : missing !== 0) return null;
	const groups = [...head, ...new Array<string>(halves.length === 2 ? missing : 0).fill("0"), ...rest];
	return groups.every((g) => /^[0-9a-f]{1,4}$/.test(g)) ? groups.map((g) => Number.parseInt(g, 16)) : null;
}

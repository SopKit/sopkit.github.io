/** UUIDs as in RFC 9562, from the browser's cryptographic random numbers. */

const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

export const formatUuid = (digits: string) => `${digits.slice(0, 8)}-${digits.slice(8, 12)}-${digits.slice(12, 16)}-${digits.slice(16, 20)}-${digits.slice(20)}`;

function finish(bytes: Uint8Array, version: number): string {
	bytes[6] = (bytes[6] & 0x0f) | (version << 4);
	bytes[8] = (bytes[8] & 0x3f) | 0x80;
	return formatUuid(hex(bytes));
}

export function uuidV4(): string {
	return finish(crypto.getRandomValues(new Uint8Array(16)), 4);
}

/** Time-ordered. Inside one list a counter keeps the order, also for many made in the same millisecond. */
export function uuidsV7(count: number, now = Date.now()): string[] {
	const start = crypto.getRandomValues(new Uint16Array(1))[0] & 0x3ff;
	return Array.from({ length: count }, (_, i) => {
		const bytes = crypto.getRandomValues(new Uint8Array(16));
		const counter = start + i;
		// 12 bits of counter fit in one millisecond; a longer list borrows the next one.
		let time = now + Math.floor(counter / 0x1000);
		for (let at = 5; at >= 0; at--) {
			bytes[at] = time % 256;
			time = Math.floor(time / 256);
		}
		bytes[6] = (counter >> 8) & 0x0f;
		bytes[7] = counter & 0xff;
		return finish(bytes, 7);
	});
}

export const NAMESPACES = {
	dns: "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
	url: "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
	oid: "6ba7b812-9dad-11d1-80b4-00c04fd430c8",
	x500: "6ba7b814-9dad-11d1-80b4-00c04fd430c8",
};

/** The same name always gives the same UUID. */
export async function uuidV5(name: string, namespace: string): Promise<string> {
	const digits = readUuid(namespace);
	if (!digits) throw new Error("The namespace has to be a UUID.");
	const text = new TextEncoder().encode(name);
	const bytes = new Uint8Array(16 + text.length);
	for (let i = 0; i < 16; i++) bytes[i] = Number.parseInt(digits.slice(i * 2, i * 2 + 2), 16);
	bytes.set(text, 16);
	return finish(new Uint8Array(await crypto.subtle.digest("SHA-1", bytes)).slice(0, 16), 5);
}

/** The 32 digits of a UUID in any common spelling, or null. */
export function readUuid(text: string): string | null {
	const match = /^(?:urn:uuid:)?\{?([0-9a-f]{8})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{12})\}?$/i.exec(text.trim());
	return match ? match.slice(1).join("").toLowerCase() : null;
}

const VERSIONS: Record<number, string> = {
	1: "version 1, made from the time and a network card address",
	2: "version 2, DCE security",
	3: "version 3, made from a name with MD5",
	4: "version 4, random",
	5: "version 5, made from a name with SHA-1",
	6: "version 6, version 1 with the time first",
	7: "version 7, time in milliseconds and random bits",
	8: "version 8, custom",
};

export function describeUuid(text: string): { digits: string; about: string; time: Date | null } | null {
	const digits = readUuid(text);
	if (!digits) return null;
	if (/^0{32}$/.test(digits)) return { digits, about: "The nil UUID: all zeros, used for \"no value\".", time: null };
	if (/^f{32}$/.test(digits)) return { digits, about: "The max UUID: all ones.", time: null };
	const variant = Number.parseInt(digits[16], 16);
	if (variant < 8 || variant > 11) return { digits, about: variant >= 12 && variant <= 13 ? "An old Microsoft GUID, not in the layout of RFC 9562." : "Not in the layout of RFC 9562, so it has no version.", time: null };
	const version = Number.parseInt(digits[12], 16);
	let time: Date | null = null;
	if (version === 7) time = new Date(Number.parseInt(digits.slice(0, 12), 16));
	if (version === 1 || version === 6) {
		const ticks = version === 1 ? BigInt(`0x${digits.slice(13, 16)}${digits.slice(8, 12)}${digits.slice(0, 8)}`) : BigInt(`0x${digits.slice(0, 12)}${digits.slice(13, 16)}`);
		// 100-nanosecond steps since 15 October 1582.
		time = new Date(Number((ticks - 122192928000000000n) / 10000n));
	}
	return { digits, about: VERSIONS[version] ? `This is ${VERSIONS[version]}.` : `Version ${version} is not defined.`, time: time && Number.isFinite(time.getTime()) ? time : null };
}

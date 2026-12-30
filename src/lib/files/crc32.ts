/** The checksum of ZIP and gzip, eight bytes at a time, which takes about half as long as one at a time. */

const TABLES = (() => {
	const all = new Int32Array(2048);
	for (let n = 0; n < 256; n++) {
		let value = n;
		for (let bit = 0; bit < 8; bit++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
		all[n] = value;
	}
	for (let i = 256; i < 2048; i++) all[i] = all[all[i - 256] & 255] ^ (all[i - 256] >>> 8);
	return Array.from({ length: 8 }, (_, i) => all.slice(i * 256, i * 256 + 256));
})();
/** The table for one byte at a time. The classic ZIP password uses it too. */
export const CRC_TABLE = TABLES[0];
const [T0, T1, T2, T3, T4, T5, T6, T7] = TABLES;

export function crc32(bytes: Uint8Array, start = 0): number {
	let crc = ~start;
	let at = 0;
	// Numbers of four bytes can only be read from an address that divides by four.
	const lead = Math.min(-bytes.byteOffset & 3, bytes.length);
	for (; at < lead; at++) crc = T0[(crc ^ bytes[at]) & 255] ^ (crc >>> 8);
	const count = ((bytes.length - lead) >> 3) * 2;
	const words = new Int32Array(bytes.buffer, count ? bytes.byteOffset + lead : 0, count);
	for (let i = 0; i < words.length; i += 2) {
		const a = crc ^ words[i];
		const b = words[i + 1];
		crc = T7[a & 255] ^ T6[(a >>> 8) & 255] ^ T5[(a >>> 16) & 255] ^ T4[a >>> 24] ^ T3[b & 255] ^ T2[(b >>> 8) & 255] ^ T1[(b >>> 16) & 255] ^ T0[b >>> 24];
	}
	for (at += words.length * 4; at < bytes.length; at++) crc = T0[(crc ^ bytes[at]) & 255] ^ (crc >>> 8);
	return ~crc >>> 0;
}

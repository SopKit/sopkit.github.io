/** Packs one file for a ZIP, in pieces. Runs in zip-worker.js, or on the page where a worker cannot start. */
import { crc32 } from "./crc32";

/**
 * "store" only makes the checksum. "browser" packs with the browser's own code, which is faster and
 * makes smaller archives than JavaScript at its normal level. "script" is JavaScript at its highest level.
 */
export type PackMethod = "store" | "browser" | "script";

export interface PackJob {
	file: Blob;
	method: PackMethod;
	/** Looks at a few samples first and only stores the file when they do not get smaller. */
	sample?: boolean;
}

export interface PackEvents {
	/** Bytes of the file that were read since the last call. */
	onBytes: (count: number) => void;
	/** The next piece of packed data. */
	onData: (data: Uint8Array<ArrayBuffer>) => void;
}

export interface PackResult {
	crc: number;
	/** Length of the packed data, or null when the file goes into the archive as it is. */
	packed: number | null;
}

const PIECE = 1024 * 1024;
const OUT = 4 * PIECE;
const SAMPLE = 64 * 1024;

async function* piecesOf(file: Blob, step = PIECE) {
	for (let at = 0; at < file.size; at += step) yield new Uint8Array(await file.slice(at, at + step).arrayBuffer());
}

/** Collects small pieces into larger ones, because each one becomes a part of the final file. */
function collector(onData: PackEvents["onData"]) {
	let part = new Uint8Array(OUT);
	let filled = 0;
	let total = 0;
	return {
		add(data: Uint8Array) {
			total += data.length;
			for (let at = 0; at < data.length; ) {
				const count = Math.min(OUT - filled, data.length - at);
				part.set(data.subarray(at, at + count), filled);
				filled += count;
				at += count;
				if (filled === OUT) {
					onData(part);
					part = new Uint8Array(OUT);
					filled = 0;
				}
			}
		},
		end() {
			if (filled) onData(part.slice(0, filled));
			return total;
		},
	};
}

const HEADER = 10;
const END = 8;
let probe: Promise<boolean> | undefined;

/** Whether the browser writes gzip with the short header that browserPack expects. All that were tried do. */
const canPack = () =>
	(probe ??= (async () => {
		const bytes = new Uint8Array(await new Response(new Blob(["SopKit"]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
		// 1F 8B: gzip. 08: packed as in a ZIP. 00: no name or other fields that would make the header longer.
		return bytes[0] === 0x1f && bytes[1] === 0x8b && bytes[2] === 8 && bytes[3] === 0 && bytes[bytes.length - 4] === 6;
	})().catch(() => false));

/**
 * The browser writes gzip, which is the same packed data as in a ZIP between a header and an end of fixed
 * length. The end holds the checksum of the content, so it does not have to be calculated here.
 */
async function browserPack(file: Blob, { onBytes, onData }: PackEvents): Promise<PackResult> {
	const packer = new CompressionStream("gzip");
	const writer = packer.writable.getWriter();
	const reader = packer.readable.getReader();
	const out = collector(onData);
	const collecting = (async () => {
		let skip = HEADER;
		let kept = new Uint8Array();
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			const data = new Uint8Array(kept.length + value.length);
			data.set(kept);
			data.set(value, kept.length);
			const start = Math.min(skip, data.length);
			const stop = Math.max(start, data.length - END);
			skip -= start;
			out.add(data.subarray(start, stop));
			kept = data.slice(stop);
		}
		const end = new DataView(kept.buffer);
		if (kept.length !== END || end.getUint32(4, true) !== file.size % 2 ** 32) throw new Error("The packed data is not complete.");
		return end.getUint32(0, true);
	})();
	// When reading fails, that error counts and not the one that follows from it here.
	collecting.catch(() => {});
	try {
		for await (const piece of piecesOf(file)) {
			await writer.ready;
			writer.write(piece).catch(() => {});
			onBytes(piece.length);
		}
		await writer.close();
	} catch (error) {
		writer.abort(error).catch(() => {});
		throw error;
	}
	return { crc: await collecting, packed: out.end() };
}

async function scriptPack(file: Blob, level: 6 | 9, { onBytes, onData }: PackEvents): Promise<PackResult> {
	const { Deflate } = await import("fflate");
	const out = collector(onData);
	const packer = new Deflate({ level }, (data) => out.add(data));
	let crc = 0;
	for await (const piece of piecesOf(file, PIECE / 4)) {
		crc = crc32(piece, crc);
		packer.push(piece);
		onBytes(piece.length);
	}
	packer.push(new Uint8Array(), true);
	return { crc, packed: out.end() };
}

/** Whether samples from the start, the end and between stay as large as they are. */
async function isPackedAlready(file: Blob): Promise<boolean> {
	let packed = 0;
	const places = [0, 0.25, 0.5, 0.75, 1];
	for (const place of places) {
		const at = Math.floor((file.size - SAMPLE) * place);
		const stream = file.slice(at, at + SAMPLE).stream().pipeThrough(new CompressionStream("gzip"));
		packed += (await new Response(stream).arrayBuffer()).byteLength;
	}
	return packed > places.length * SAMPLE * 0.98;
}

export async function packFile({ file, method, sample }: PackJob, events: PackEvents): Promise<PackResult> {
	const canBrowser = method !== "store" && (await canPack());
	if (method === "store" || (sample && canBrowser && file.size > 16 * SAMPLE && (await isPackedAlready(file)))) {
		let crc = 0;
		for await (const piece of piecesOf(file, OUT)) {
			crc = crc32(piece, crc);
			events.onBytes(piece.length);
		}
		return { crc, packed: null };
	}
	if (method === "script") return scriptPack(file, 9, events);
	return canBrowser ? browserPack(file, events) : scriptPack(file, 6, events);
}

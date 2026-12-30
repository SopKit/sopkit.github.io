/**
 * SHA-2 and SHA-3 in WebAssembly. JavaScript has no fast 64-bit numbers, so
 * SHA-512 is about four times and SHA-3 about two and a half times as fast here.
 * Source and build command: wasm-src/sums.
 */
import type { RunningHash } from "./digest-file";
import type { FileAlgorithm } from "./file-checksum";

interface SumsExports {
	memory: WebAssembly.Memory;
	__wasm_call_ctors: () => void;
	blood_alloc: (bytes: number, align: number) => number;
	blood_free: (at: number, bytes: number) => void;
	sha256_blocks: BlockFunction;
	sha512_blocks: BlockFunction;
	keccak_blocks: BlockFunction;
}
type BlockFunction = (state: number, words: number, data: number, bytes: number, rate?: number) => number;

/** Fills a buffer of 256 KB before each call, so the memory of the module does not grow with the file. */
const ROOM = 262_144;

const SHA256 = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
// Upper and lower half of each start value of FIPS 180-4.
const SHA512 = [0x6a09e667, 0xf3bcc908, 0xbb67ae85, 0x84caa73b, 0x3c6ef372, 0xfe94f82b, 0xa54ff53a, 0x5f1d36f1, 0x510e527f, 0xade682d1, 0x9b05688c, 0x2b3e6c1f, 0x1f83d9ab, 0xfb41bd6b, 0x5be0cd19, 0x137e2179];
const SHA384 = [0xcbbb9d5d, 0xc1059ed8, 0x629a292a, 0x367cd507, 0x9159015a, 0x3070dd17, 0x152fecd8, 0xf70e5939, 0x67332667, 0xffc00b31, 0x8eb44a87, 0x68581511, 0xdb0c2e0d, 0x64f98fa7, 0x47b5481d, 0xbefa4fa4];

interface Plan {
	run: "sha256_blocks" | "sha512_blocks" | "keccak_blocks";
	block: number;
	size: number;
	/** Empty for SHA-3, which starts with zeros and pads in its own way. */
	start: number[];
}
const PLANS: Partial<Record<FileAlgorithm, Plan>> = {
	"SHA-256": { run: "sha256_blocks", block: 64, size: 32, start: SHA256 },
	"SHA-384": { run: "sha512_blocks", block: 128, size: 48, start: SHA384 },
	"SHA-512": { run: "sha512_blocks", block: 128, size: 64, start: SHA512 },
	"SHA3-256": { run: "keccak_blocks", block: 136, size: 32, start: [] },
	"SHA3-512": { run: "keccak_blocks", block: 72, size: 64, start: [] },
};

export interface SumsModule {
	/** Undefined for MD5 and SHA-1, where JavaScript is as fast. */
	start: (algorithm: FileAlgorithm) => RunningHash | undefined;
}

function begin(sums: SumsExports, { run, block, size, start }: Plan): RunningHash {
	const isSponge = start.length === 0;
	const is64 = run === "sha512_blocks";
	const stateBytes = isSponge ? 200 : start.length * 4;
	const words = isSponge ? 25 : is64 ? 8 : start.length;
	const room = Math.floor(ROOM / block) * block;
	const state = sums.blood_alloc(stateBytes, 16) >>> 0;
	const buffer = sums.blood_alloc(room, 16) >>> 0;
	if (!state || !buffer) throw new Error("The checksum module has no memory left.");
	// The memory can move when it grows, so views are made new for every use.
	const bytes = (at: number, length: number) => new Uint8Array(sums.memory.buffer, at, length);
	const stateView = () => new DataView(sums.memory.buffer, state, stateBytes);
	bytes(state, stateBytes).fill(0);
	// WebAssembly keeps numbers with the lowest byte first, so the lower half of a 64-bit word comes first.
	for (const [i, word] of start.entries()) stateView().setUint32((is64 ? i ^ 1 : i) * 4, word, true);
	let held = 0;
	let total = 0;
	const work = (length: number) => {
		if (sums[run](state, words, buffer, length, block) >>> 0 !== length) throw new Error("The checksum module stopped.");
	};
	return {
		update(data) {
			total += data.length;
			for (let at = 0; at < data.length; ) {
				const count = Math.min(room - held, data.length - at);
				bytes(buffer, room).set(data.subarray(at, at + count), held);
				held += count;
				at += count;
				if (held === room) {
					work(room);
					held = 0;
				}
			}
		},
		digest() {
			const rest = held % block;
			const whole = held - rest;
			const lengthBytes = isSponge ? 0 : is64 ? 16 : 8;
			const tail = new Uint8Array(isSponge || rest + 1 + lengthBytes <= block ? block : 2 * block);
			tail.set(bytes(buffer + whole, rest));
			if (whole) work(whole);
			if (isSponge) {
				tail[rest] = 0x06;
				tail[tail.length - 1] |= 0x80;
			} else {
				tail[rest] = 0x80;
				const view = new DataView(tail.buffer);
				view.setUint32(tail.length - 4, (total * 8) >>> 0);
				view.setUint32(tail.length - 8, Math.floor(total / 0x20000000));
			}
			bytes(buffer, tail.length).set(tail);
			work(tail.length);
			const digest = bytes(state, size).slice();
			if (!isSponge) {
				const view = stateView();
				const out = new DataView(digest.buffer);
				for (let i = 0; i * 4 < size; i++) out.setUint32(i * 4, view.getUint32((is64 ? i ^ 1 : i) * 4, true));
			}
			sums.blood_free(state, stateBytes);
			sums.blood_free(buffer, room);
			return digest;
		},
	};
}

export async function readSums(source: BufferSource): Promise<SumsModule> {
	const { instance } = await WebAssembly.instantiate(source, {});
	const sums = instance.exports as unknown as SumsExports;
	sums.__wasm_call_ctors();
	return {
		start(algorithm) {
			const plan = PLANS[algorithm];
			return plan && begin(sums, plan);
		},
	};
}

let opening: Promise<SumsModule | null> | undefined;

/** Loads the module on first use. Null when that fails; the caller then stays with JavaScript. */
export function openSums(): Promise<SumsModule | null> {
	opening ??= (async () => {
		const response = await fetch(new URL("/vendor/blood/sums.wasm", self.location.origin));
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		return readSums(await response.arrayBuffer());
	})().catch(() => null);
	return opening;
}

"use client";

let jpegEncReady: Promise<void> | null = null;
let jpegDecReady: Promise<void> | null = null;
let avifEncModuleReady: Promise<{ encode: (data: Uint8Array, width: number, height: number, options: Record<string, unknown>) => Uint8Array | null }> | null = null;
let avifDecReady: Promise<void> | null = null;
let jxlEncModuleReady: Promise<{ encode: (data: Uint8ClampedArray, width: number, height: number, options: Record<string, unknown>) => Uint8Array | null }> | null = null;
let jxlDecReady: Promise<void> | null = null;
let qoiEncReady: Promise<void> | null = null;
let qoiDecReady: Promise<void> | null = null;
let oxipngReady: Promise<void> | null = null;

function wasmLocate(filename: string) {
	const name = filename.split("/").pop() || filename;
	return `/vendor/jsquash/${name}`;
}

export async function getJpegEncoder() {
	const mod = await import("@jsquash/jpeg/encode.js");
	jpegEncReady ??= mod.init({ locateFile: wasmLocate } as never).then(() => undefined);
	await jpegEncReady;
	return mod.default;
}

export async function getJpegDecoder() {
	const mod = await import("@jsquash/jpeg/decode.js");
	jpegDecReady ??= mod.init({ locateFile: wasmLocate } as never).then(() => undefined);
	await jpegDecReady;
	return mod.default;
}

export async function getAvifEncoder() {
	// Import the single-threaded Emscripten codec directly to avoid bundling unused pthread workers.
	const [{ default: avifEncoder }, { initEmscriptenModule }, { defaultOptions }] = await Promise.all([
		import("@jsquash/avif/codec/enc/avif_enc.js"),
		import("@jsquash/avif/utils.js"),
		import("@jsquash/avif/meta.js"),
	]);
	avifEncModuleReady ??= initEmscriptenModule(avifEncoder as never, undefined, {
		locateFile: wasmLocate,
	} as never) as unknown as NonNullable<typeof avifEncModuleReady>;
	const module = await avifEncModuleReady;
	return async (data: ImageData, options: Record<string, unknown> = {}) => {
		const merged = { ...defaultOptions, ...options };
		if (merged.lossless) {
			merged.quality = 100;
			merged.qualityAlpha = -1;
			merged.subsample = 3;
		}
		const output = module.encode(new Uint8Array(data.data.buffer), data.width, data.height, merged);
		if (!output) throw new Error("Encoding error.");
		return output.buffer;
	};
}

export async function getAvifDecoder() {
	const mod = await import("@jsquash/avif/decode.js");
	avifDecReady ??= mod.init({ locateFile: wasmLocate } as never).then(() => undefined);
	await avifDecReady;
	return mod.default;
}

export async function getJxlEncoder() {
	// Import the single-threaded Emscripten codec directly to avoid bundling unused pthread workers.
	const [{ default: jxlEncoder }, { initEmscriptenModule }, { defaultOptions }] = await Promise.all([
		import("@jsquash/jxl/codec/enc/jxl_enc.js"),
		import("@jsquash/jxl/utils.js"),
		import("@jsquash/jxl/meta.js"),
	]);
	jxlEncModuleReady ??= initEmscriptenModule(jxlEncoder as never, undefined, {
		locateFile: wasmLocate,
	} as never) as unknown as NonNullable<typeof jxlEncModuleReady>;
	const module = await jxlEncModuleReady;
	return async (data: ImageData, options: Record<string, unknown> = {}) => {
		const merged = { ...defaultOptions, ...options };
		if (merged.lossless) {
			merged.quality = 100;
			merged.lossyModular = false;
			merged.lossyPalette = false;
		}
		const output = module.encode(data.data, data.width, data.height, merged);
		if (!output) throw new Error("Encoding error.");
		return output.buffer;
	};
}

export async function getJxlDecoder() {
	const mod = await import("@jsquash/jxl/decode.js");
	jxlDecReady ??= mod.init({ locateFile: wasmLocate } as never).then(() => undefined);
	await jxlDecReady;
	return mod.default;
}

export async function getQoiEncoder() {
	const mod = await import("@jsquash/qoi/encode.js");
	qoiEncReady ??= mod.init({ locateFile: wasmLocate } as never).then(() => undefined);
	await qoiEncReady;
	return mod.default;
}

export async function getQoiDecoder() {
	const mod = await import("@jsquash/qoi/decode.js");
	qoiDecReady ??= mod.init({ locateFile: wasmLocate } as never).then(() => undefined);
	await qoiDecReady;
	return mod.default;
}

export async function getOxipngOptimiser() {
	// Use single-threaded oxipng pkg to avoid wasm-bindgen-rayon's cyclic workerHelpers import graph.
	const [pkg, { defaultOptions }] = await Promise.all([
		import("@jsquash/oxipng/codec/pkg/squoosh_oxipng.js"),
		import("@jsquash/oxipng/meta.js"),
	]);
	oxipngReady ??= pkg.default("/vendor/jsquash/squoosh_oxipng_bg.wasm").then(() => undefined);
	await oxipngReady;
	return async (data: BufferSource | ImageData, options: Record<string, unknown> = {}) => {
		const merged = { ...defaultOptions, ...options };
		if (data instanceof ImageData) {
			return pkg.optimise_raw(data.data, data.width, data.height, merged.level, merged.interlace, merged.optimiseAlpha).buffer;
		}
		const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
		return pkg.optimise(bytes, merged.level, merged.interlace, merged.optimiseAlpha).buffer;
	};
}

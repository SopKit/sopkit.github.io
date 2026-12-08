"use client";

let jpegEncReady: Promise<void> | null = null;
let jpegDecReady: Promise<void> | null = null;
let avifEncReady: Promise<void> | null = null;
let avifDecReady: Promise<void> | null = null;
let jxlEncReady: Promise<void> | null = null;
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
	const mod = await import("@jsquash/avif/encode.js");
	avifEncReady ??= mod.init({ locateFile: wasmLocate } as never).then(() => undefined);
	await avifEncReady;
	return mod.default;
}

export async function getAvifDecoder() {
	const mod = await import("@jsquash/avif/decode.js");
	avifDecReady ??= mod.init({ locateFile: wasmLocate } as never).then(() => undefined);
	await avifDecReady;
	return mod.default;
}

export async function getJxlEncoder() {
	const mod = await import("@jsquash/jxl/encode.js");
	jxlEncReady ??= mod.init({ locateFile: wasmLocate } as never).then(() => undefined);
	await jxlEncReady;
	return mod.default;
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
	const mod = await import("@jsquash/oxipng/optimise.js");
	oxipngReady ??= mod.init("/vendor/jsquash/squoosh_oxipng_bg.wasm").then(() => undefined);
	await oxipngReady;
	return mod.default;
}

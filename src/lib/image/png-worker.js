import init, { optimise, optimise_raw } from "@jsquash/oxipng/codec/pkg/squoosh_oxipng.js";
import { quantize } from "gifenc";

import { paint, paletteShares, reduceColors } from "./palette";

// Messages in: { id, file, level } packs an existing PNG again without loss,
// { id, rgba, width, height, level, colors, dither } saves pixels as PNG, with
// at most `colors` colors when that is above 0.
// Messages out: { id, bytes, exact, hardEdges, shares } or { id, error }.
const ready = init(new URL("/vendor/jsquash/squoosh_oxipng_bg.wasm", self.location.origin));

self.onmessage = async ({ data }) => {
	const { id, file, rgba, width, height, level, colors, dither } = data;
	try {
		await ready;
		let bytes;
		let exact = true;
		let hardEdges = false;
		let shares;
		if (file) {
			bytes = optimise(file, level, false, false);
		} else {
			let pixels = rgba;
			if (colors > 0) {
				const reduced = reduceColors(rgba, width, colors, dither, quantize);
				pixels = paint(reduced);
				exact = reduced.exact;
				hardEdges = reduced.hardEdges;
				shares = paletteShares(reduced);
			}
			bytes = optimise_raw(pixels, width, height, level, false, false);
		}
		self.postMessage({ id, bytes, exact, hardEdges, shares }, [bytes.buffer]);
	} catch (error) {
		self.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
	}
};

import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import { corePath } from "../../src/lib/engines/ocr.js";
import { evenLight } from "../../src/lib/image/even-light";
import { ocrAdvice } from "../../src/lib/image/ocr-reading";

describe("evening out the light", () => {
	test("a shadow across the page disappears and the writing stays dark", () => {
		const width = 240;
		const height = 120;
		const data = new Uint8ClampedArray(width * height * 4);
		for (let i = 0; i < width * height; i++) {
			const x = i % width;
			const paper = 230 - (130 * x) / width;
			const isInk = x % 12 === 0 && Math.floor(i / width) % 20 < 8;
			data.set([isInk ? paper * 0.3 : paper, isInk ? paper * 0.3 : paper, isInk ? paper * 0.3 : paper, 255], i * 4);
		}
		const at = (x: number, y: number) => data[(y * width + x) * 4];
		expect(at(18, 60) - at(222, 60)).toBeGreaterThan(100);
		evenLight({ width, height, data });
		expect(Math.abs(at(18, 70) - at(222, 70))).toBeLessThan(12);
		expect(at(120, 64)).toBeLessThan(at(126, 64) - 120);
	});
});

describe("advice on a reading", () => {
	test("sound readings need none", () => expect(ocrAdvice("Invoice 4471", 95)).toBe(""));
	test("no text", () => expect(ocrAdvice("", 0)).toContain("No text was found"));
	test("unsure readings name the likely causes", () => {
		const advice = ocrAdvice("TE Uh UIST 2", 40);
		expect(advice).toContain("40% sure");
		expect(advice).toContain("Hindi");
	});
});

test("the reading engine with SIMD is used where the browser can run it", () => {
	const validate = WebAssembly.validate;
	const paths = [true, false].map((hasSimd) => {
		WebAssembly.validate = () => hasSimd;
		return corePath();
	});
	WebAssembly.validate = validate;
	expect(paths[0]).toContain("core-simd-lstm");
	expect(paths[1]).not.toContain("simd");
	// public/vendor is filled during the build, after the tests, so check the list it is filled from.
	const copied = fs.readFileSync("scripts/copy-vendor-assets.mjs", "utf8");
	for (const path of paths) expect(copied).toContain(`["node_modules/tesseract.js-core/${path.split("/").pop()}", "public${path}"`);
	// Bun's engine has SIMD, so the real check must accept the test module.
	expect(corePath()).toBe(paths[0]);
});

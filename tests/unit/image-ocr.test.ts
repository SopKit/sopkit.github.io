import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import { corePath, readAnyWay, readerCount, shareOut, turnBack } from "../../src/lib/engines/ocr.js";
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
		expect(advice).toContain("It looked for English");
		expect(ocrAdvice("TE Uh UIST 2", 40, "Tamil and English")).toContain("It looked for Tamil and English");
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

describe("reading several pages at the same time", () => {
	const machine = (hardwareConcurrency: number, deviceMemory?: number) => ({ hardwareConcurrency, deviceMemory }) as Navigator;
	test("never more readers than pages, cores or memory allow", () => {
		expect(readerCount(1, machine(16, 8), false)).toBe(1);
		expect(readerCount(20, machine(16, 8), false)).toBe(4);
		expect(readerCount(20, machine(4, 8), false)).toBe(2);
		expect(readerCount(20, machine(16, 4), false)).toBe(2);
		// Safari and Firefox do not tell how much memory there is.
		expect(readerCount(20, machine(8), true)).toBe(2);
		expect(readerCount(20, machine(1), false)).toBe(1);
	});
	test("each page is read once, by whichever reader is free", async () => {
		const read: string[] = [];
		await shareOut(["slow", "fast"], ["a", "b", "c", "d"], async (reader: string, page: string, at: number) => {
			await new Promise((resolve) => setTimeout(resolve, reader === "slow" ? 40 : 5));
			read.push(`${at}${page} ${reader}`);
		});
		expect(read.map((line) => line.slice(0, 2)).sort()).toEqual(["0a", "1b", "2c", "3d"]);
		expect(read.filter((line) => line.endsWith("fast")).length).toBe(3);
	});
	test("stopping ends the work after the pages in hand", async () => {
		const stop = new AbortController();
		const read: number[] = [];
		const work = shareOut(["one"], [1, 2, 3], async (_: string, page: number) => {
			read.push(page);
			stop.abort(new Error("stopped"));
		}, stop.signal);
		expect(work).rejects.toThrow("stopped");
		await work.catch(() => {});
		expect(read).toEqual([1]);
	});
});

describe("pages that were scanned sideways", () => {
	test("places on the turned page lead back to the original", () => {
		// The upper left corner of a page of 200 by 300 after each clockwise turn.
		expect(turnBack(1, 200, 300)(300, 0)).toEqual([0, 0]);
		expect(turnBack(2, 200, 300)(200, 300)).toEqual([0, 0]);
		expect(turnBack(3, 200, 300)(0, 200)).toEqual([0, 0]);
		// The lower right corner.
		expect(turnBack(1, 200, 300)(0, 200)).toEqual([200, 300]);
		expect(turnBack(3, 200, 300)(300, 0)).toEqual([200, 300]);
	});
	test("clear and empty pages are read once", async () => {
		for (const data of [{ confidence: 91, text: "Invoice" }, { confidence: 0, text: " \n" }]) {
			let times = 0;
			const read = await readAnyWay({ recognize: async () => (times++, { data }) }, {}, undefined);
			expect(times).toBe(1);
			expect(read.data).toBe(data);
			expect(read.back(3, 4)).toEqual([3, 4]);
		}
	});
});

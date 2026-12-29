import { describe, expect, it } from "bun:test";
import { countValues, describeHistogram, histogramCsv, summarize } from "../../src/lib/image/histogram";

// Red pixel twice, one mid grey, one white, one fully transparent black.
const data = [255, 0, 0, 255, 255, 0, 0, 255, 128, 128, 128, 255, 255, 255, 255, 255, 0, 0, 0, 0];

describe("image histogram", () => {
	it("counts each channel and leaves out transparent pixels", () => {
		const result = countValues(data);
		expect([result.included, result.total]).toEqual([4, 5]);
		expect([result.red[255], result.red[128], result.red[0]]).toEqual([3, 1, 0]);
		expect([result.green[0], result.green[128], result.green[255]]).toEqual([2, 1, 1]);
		expect([result.alpha[0], result.alpha[255]]).toEqual([1, 4]);
		// .2126 × 255 = 54.2 for pure red.
		expect([result.brightness[54], result.brightness[128], result.brightness[255]]).toEqual([2, 1, 1]);
	});
	it("counts transparent pixels when asked", () => {
		expect(countValues(data, true).red[0]).toBe(1);
	});
	it("summarizes with a true mean and median", () => {
		const bins = new Array(256).fill(0);
		bins[10] = 1;
		bins[20] = 1;
		bins[60] = 2;
		expect(summarize(bins)).toEqual({ mean: 37.5, median: 20, low: 10, high: 60 });
		expect(summarize(new Array(256).fill(0))).toBeNull();
	});
	it("writes 256 rows that add up", () => {
		const rows = histogramCsv(countValues(data)).trim().split("\n");
		expect(rows).toHaveLength(257);
		expect(rows[0]).toBe("value,red,green,blue,alpha,brightness");
		expect(rows[256]).toBe("255,3,1,1,4,1");
	});
	it("mentions clipped pixels and what was skipped", () => {
		const text = describeHistogram(countValues(data), 5, 1);
		expect(text).toContain("1 fully transparent pixels were left out");
		expect(text).toContain("Pure white (255): 25.0%");
	});
});

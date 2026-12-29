import { describe, expect, it } from "bun:test";
import { byteRange, encodeIntoRange, formatKb, pickVersions, pixelProblem, rangeProblem, shrinkIntoRange, versionSides } from "@/lib/exam/file-size";

/** A fake JPEG whose size grows with quality: `perStep` bytes for each quality step. */
const fake = (perStep: number) => async (quality: number) => {
	const bytes = new Uint8Array(Math.max(4, Math.round(perStep * quality)));
	bytes.set([0xff, 0xd8, 0xff, 0xd9]);
	return bytes;
};

describe("byteRange", () => {
	it("is safe for portals that count 1,000 or 1,024 bytes", () => {
		expect(byteRange(20, 50)).toEqual({ minBytes: 20480, maxBytes: 50000 });
		expect(byteRange(0, 20)).toEqual({ minBytes: 0, maxBytes: 20000 });
	});
	it("keeps a window when minimum and maximum touch", () => {
		expect(byteRange(20, 20)).toEqual({ minBytes: 20480, maxBytes: 20480 });
	});
});

describe("encodeIntoRange", () => {
	it("takes the best quality that fits", async () => {
		// 600 bytes a step: 50,000 / 600 = 83.3, so quality 83 is the last that fits.
		const result = await encodeIntoRange(fake(600), byteRange(20, 50));
		expect(result).toMatchObject({ status: "fits", quality: 83, filler: 0 });
		expect(result.bytes.length).toBe(49800);
	});
	it("adds filler below the minimum and stays a JPEG", async () => {
		const result = await encodeIntoRange(fake(50), byteRange(20, 50));
		expect(result.status).toBe("filled");
		expect(result.quality).toBe(100);
		expect(result.bytes.length).toBe(20480);
		expect(result.filler).toBe(20480 - 5000);
		expect([...result.bytes.subarray(0, 4)]).toEqual([0xff, 0xd8, 0xff, 0xfe]);
	});
	it("says so when nothing fits", async () => {
		const result = await encodeIntoRange(fake(60000), byteRange(0, 50));
		expect(result).toMatchObject({ status: "over", quality: 1 });
	});
});

describe("shrinkIntoRange", () => {
	const encodeAt = (scale: number) => fake(4000 * scale * scale);
	it("keeps every pixel when quality alone is enough", async () => {
		// 4,000 × 72 = 288,000 bytes, below 300,000.
		expect((await shrinkIntoRange(encodeAt, byteRange(0, 300))).scale).toBe(1);
	});
	it("gives up pixels before quality falls under the floor", async () => {
		const result = await shrinkIntoRange(encodeAt, byteRange(0, 50));
		// scale² × 288,000 = 50,000 gives a scale of 0.4167.
		expect(result.scale).toBeGreaterThan(0.405);
		expect(result.scale).toBeLessThanOrEqual(0.4167);
		expect(result.quality).toBeGreaterThanOrEqual(72);
		expect(result.bytes.length).toBeLessThanOrEqual(50000);
	});
});

describe("versions", () => {
	it("offers the photo's own size first, then smaller steps", () => {
		expect(versionSides(1000)).toEqual([1000, 900, 600, 400, 250, 150]);
		expect(versionSides(4000)[0]).toBe(2000);
	});
	it("suggests the largest clean one and drops hopeless ones", () => {
		const all = [12, 45, 74, 95, 100].map((quality, i) => ({ side: 1600 - i * 300, quality, size: 1 }));
		const { versions, suggested } = pickVersions(all);
		expect(versions.map((version) => version.quality)).toEqual([45, 74, 95, 100]);
		expect(suggested?.quality).toBe(74);
		expect(pickVersions([])).toEqual({ versions: [], suggested: null });
	});
});

describe("messages", () => {
	it("explains bad limits", () => {
		expect(rangeProblem(20, 50)).toBeNull();
		expect(rangeProblem(50, 20)).toContain("above the maximum");
		expect(rangeProblem(0, Number.NaN)).toContain("at least 1 KB");
		expect(pixelProblem(413, 531)).toBeNull();
		expect(pixelProblem(0, 531)).toContain("at least 10");
		expect(pixelProblem(9000, 531)).toContain("6,000");
	});
	it("writes sizes the way phones do", () => {
		expect([20480, 51200, 204800, 1572864].map(formatKb)).toEqual(["20.0 KB", "50.0 KB", "200 KB", "1.50 MB"]);
	});
});

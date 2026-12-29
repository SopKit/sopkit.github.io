import { describe, expect, it } from "bun:test";
import { findSetting, looksSigned, pixelsFor, placeOnPage, withoutExif } from "@/lib/exam/pdf-plan";

/** Bytes grow with the square of the step and with quality. */
const model = (factor: number) => async ({ step, quality }: { step: number; quality: number }) => step * step * quality * factor;

describe("findSetting", () => {
	it("keeps the best setting when it fits at once", async () => {
		expect(await findSetting(model(0.01), [200, 150], 100_000)).toEqual({ step: 200, quality: 88 });
	});
	it("lowers quality before resolution", async () => {
		// 200² × q ≤ 2,400,000 gives q ≤ 60; the search stops within two of it.
		const found = await findSetting(model(1), [200, 150], 2_400_000);
		expect(found?.step).toBe(200);
		expect(found?.quality).toBeGreaterThanOrEqual(58);
		expect(found?.quality).toBeLessThanOrEqual(60);
	});
	it("moves to the next resolution when quality 45 is still too large", async () => {
		// 200² × 45 = 1,800,000; 150² × 45 = 1,012,500.
		expect((await findSetting(model(1), [200, 150], 1_500_000))?.step).toBe(150);
	});
	it("goes below the floor only at the last step, and gives up honestly", async () => {
		const low = await findSetting(model(1), [200, 100], 300_000); // 100² × 30
		expect(low?.step).toBe(100);
		expect(low?.quality).toBeGreaterThanOrEqual(28);
		expect(low?.quality).toBeLessThanOrEqual(30);
		expect(await findSetting(model(1), [200, 100], 100_000)).toBeNull();
	});
	it("never returns a setting above the limit", async () => {
		for (let limit = 150_000; limit < 4_000_000; limit += 123_457) {
			const found = await findSetting(model(1), [200, 150, 120, 96, 75], limit);
			if (found) expect(found.step ** 2 * found.quality).toBeLessThanOrEqual(limit);
		}
	});
});

describe("pages", () => {
	it("turns the page for a wide photo and centres it", () => {
		const { page, picture } = placeOnPage({ width: 4000, height: 3000 }, "a4", 0);
		expect([page.width, page.height].map(Math.round)).toEqual([842, 595]);
		expect(Math.round(picture.height)).toBe(595);
		expect(Math.round(picture.width)).toBe(794); // 595.28 × 4 / 3
		expect(picture.x).toBeCloseTo((page.width - picture.width) / 2, 6);
	});
	it("shapes the page like the photo, without giant pages", () => {
		const { page } = placeOnPage({ width: 3000, height: 1000 }, "photo", 0);
		expect([page.width, page.height].map(Math.round)).toEqual([595, 198]);
	});
	it("never asks for more pixels than the photo has", () => {
		expect(pixelsFor({ width: 1654, height: 2339 }, { width: 595.28, height: 841.89 }, 100)).toEqual({ width: 827, height: 1169 });
		expect(pixelsFor({ width: 300, height: 400 }, { width: 595, height: 793 }, 200)).toEqual({ width: 300, height: 400 });
	});
});

describe("bytes", () => {
	it("drops EXIF and keeps the rest", () => {
		const jpeg = Uint8Array.of(0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xe1, 0, 5, 9, 9, 9, 0xff, 0xdb, 0, 3, 7, 0xff, 0xda, 0, 2, 5, 5);
		expect([...withoutExif(jpeg)]).toEqual([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xdb, 0, 3, 7, 0xff, 0xda, 0, 2, 5, 5]);
	});
	it("spots a signed PDF", () => {
		expect(looksSigned(new TextEncoder().encode("<< /Type /Sig /ByteRange [0 1 2 3] >>"))).toBe(true);
		expect(looksSigned(new TextEncoder().encode("%PDF-1.4"))).toBe(false);
	});
});

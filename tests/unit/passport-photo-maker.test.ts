import { describe, expect, it } from "bun:test";
import { sheetLayout } from "@/lib/exam/frame";
import { mmToPixels, PAPERS, PASSPORT_PHOTOS, SHEET_GAP } from "@/lib/exam/passport-photos";

const layout = (paperId: string, width: number, height: number) => {
	const paper = PAPERS.find((entry) => entry.id === paperId);
	if (!paper) throw new Error(paperId);
	return sheetLayout(paper, { width, height }, paper.margin, SHEET_GAP);
};

describe("print sheets", () => {
	it("counts 35 × 45 mm photos", () => {
		// 4 × 6 inch: (101.6 - 6 + 2) / 47 = 2.07 across and (152.4 - 6 + 2) / 37 = 4.01 down, on their side.
		expect(layout("4x6", 35, 45)).toEqual({ columns: 2, rows: 4, copies: 8, turned: true });
		// A4: (210 - 10 + 2) / 37 = 5.45 across and (297 - 10 + 2) / 47 = 6.14 down.
		expect(layout("a4", 35, 45)).toEqual({ columns: 5, rows: 6, copies: 30, turned: false });
		expect(layout("5x7", 35, 45)).toEqual({ columns: 3, rows: 3, copies: 9, turned: false });
	});
	it("counts 2 × 2 inch photos", () => {
		expect(layout("4x6", 51, 51).copies).toBe(2);
		expect(layout("a4", 51, 51).copies).toBe(15); // 202 / 53 = 3.8 across, 289 / 53 = 5.4 down
	});
});

describe("presets", () => {
	it("keeps upload and print shapes alike", () => {
		for (const photo of PASSPORT_PHOTOS) expect(Math.abs(photo.width / photo.height - photo.widthMm / photo.heightMm)).toBeLessThan(0.003);
	});
	it("matches the documents", () => {
		const size = (id: string) => PASSPORT_PHOTOS.filter((photo) => photo.id === id).map((photo) => [photo.width, photo.height, photo.maxKb])[0];
		expect(size("india")).toEqual([630, 810, 200]);
		expect(size("oci")).toEqual([600, 600, 200]);
		expect(size("us-visa")).toEqual([600, 600, 240]);
	});
	it("turns millimetres into pixels", () => {
		expect([mmToPixels(35, 300), mmToPixels(45, 300), mmToPixels(101.6, 300)]).toEqual([413, 531, 1200]);
	});
});

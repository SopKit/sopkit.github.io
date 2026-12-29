import { describe, expect, it } from "bun:test";
import { PAPERS, fitOn, pagePixels, paperById, sidesIn } from "@/lib/units/paper-sizes";

describe("paper sizes", () => {
	it("uses inches for US paper, so Letter at 300 DPI is 2550 × 3300", () => {
		expect(pagePixels(paperById("letter"), 300)).toEqual({ width: 2550, height: 3300 });
		expect(pagePixels(paperById("legal"), 300)).toEqual({ width: 2550, height: 4200 });
		expect(pagePixels(paperById("tabloid"), 300)).toEqual({ width: 3300, height: 5100 });
		expect(sidesIn(paperById("letter"), "mm")).toEqual({ width: 215.9, height: 279.4 });
	});

	it("gives the well-known A4 pixel sizes", () => {
		// 210 / 25.4 x dpi and 297 / 25.4 x dpi, rounded
		expect(pagePixels(paperById("A4"), 72)).toEqual({ width: 595, height: 842 });
		expect(pagePixels(paperById("A4"), 96)).toEqual({ width: 794, height: 1123 });
		expect(pagePixels(paperById("A4"), 150)).toEqual({ width: 1240, height: 1754 });
		expect(pagePixels(paperById("A4"), 300)).toEqual({ width: 2480, height: 3508 });
		expect(pagePixels(paperById("A4"), 300, true)).toEqual({ width: 3508, height: 2480 });
	});

	it("follows the ISO rule: each size is the last one halved, rounded down", () => {
		for (const series of ["A", "B"]) {
			const sizes = PAPERS.filter((paper) => new RegExp(`^${series}\\d+$`).test(paper.id));
			for (let i = 1; i < sizes.length; i++) {
				expect(sizes[i].height).toBe(sizes[i - 1].width);
				expect(sizes[i].width).toBe(Math.floor(sizes[i - 1].height / 2));
			}
		}
	});

	it("matches the copier settings printed on machines", () => {
		const percent = (from: string, to: string) => Math.round(fitOn(paperById(from), paperById(to)).percent);
		expect(percent("A4", "A3")).toBe(141);
		expect(percent("A3", "A4")).toBe(71);
		expect(percent("B4", "A4")).toBe(84);
		expect(percent("A4", "B4")).toBe(119);
		// 279.4 / 297 and 210 / 215.9
		expect(percent("A4", "letter")).toBe(94);
		expect(percent("letter", "A4")).toBe(97);
		expect(fitOn(paperById("A4"), paperById("letter")).spareHeight).toBe(0);
		expect(fitOn(paperById("A4"), paperById("A4"))).toEqual({ percent: 100, spareWidth: 0, spareHeight: 0 });
		// Turned sideways the same blank strip is at the side, not at the bottom.
		const upright = fitOn(paperById("letter"), paperById("A4"));
		const sideways = fitOn(paperById("letter"), paperById("A4"), true);
		expect(sideways).toEqual({ percent: upright.percent, spareWidth: upright.spareHeight, spareHeight: 0 });
	});
});

import { describe, expect, it } from "bun:test";
import { captionLines, formatDate, layoutCaption, SMALLEST_FONT } from "@/lib/exam/caption";

describe("formatDate", () => {
	it("keeps the day that was typed", () => {
		expect(formatDate("2027-01-05", "dd-mm-yyyy")).toBe("05-01-2027");
		expect(formatDate("2027-01-05", "dd/mm/yyyy")).toBe("05/01/2027");
		expect(formatDate("2026-12-31", "dd mon yyyy")).toBe("31 Dec 2026");
		expect(formatDate("", "dd-mm-yyyy")).toBe("");
	});
});

describe("captionLines", () => {
	it("prints only what was filled in", () => {
		expect(captionLines({ name: "  Asha   Kumari ", date: "05-01-2027", dateLabel: "DOP:", capitals: true })).toEqual(["ASHA KUMARI", "DOP: 05-01-2027"]);
		expect(captionLines({ name: "Asha", date: "", dateLabel: "DOP:", capitals: false })).toEqual(["Asha"]);
		expect(captionLines({ name: "", date: "05-01-2027", dateLabel: "", capitals: true })).toEqual(["05-01-2027"]);
		expect(captionLines({ name: "", date: "", dateLabel: "DOB:", capitals: true })).toEqual([]);
	});
});

describe("layoutCaption", () => {
	// 60 pixels a letter at a 100-pixel font.
	const measure = (text: string) => text.length * 60;
	it("uses the wanted size when it fits", () => {
		// "ASHA KUMARI" is 660 at 100 px, so 198 at 30 px, inside 413 × 0.94 = 388.
		const layout = layoutCaption(["ASHA KUMARI", "05-01-2027"], 413, 30, measure);
		expect(layout).toMatchObject({ font: 30, strip: 93, fits: true }); // 2 × 37.5 + 2 × 9
		expect(layout.centres).toEqual([27.75, 65.25]);
	});
	it("shrinks for a long name", () => {
		// 30 letters: 1,800 at 100 px; 388.22 / 1,800 = 21.57.
		expect(layoutCaption(["X".repeat(30)], 413, 37, measure).font).toBe(21);
	});
	it("admits when even the smallest font is too wide", () => {
		expect(layoutCaption(["X".repeat(60)], 200, 16, measure)).toMatchObject({ font: SMALLEST_FONT, fits: false });
	});
	it("takes no room without text", () => {
		expect(layoutCaption([], 413, 30, measure).strip).toBe(0);
	});
});

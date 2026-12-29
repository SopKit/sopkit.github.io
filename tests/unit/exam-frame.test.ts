import { describe, expect, it } from "bun:test";
import { CENTRED, cropRect, dragFraming, fitInside, growToShape, inkBounds, judgeBackground, whitenPaper } from "@/lib/exam/frame";

function picture(width: number, height: number, tone: (x: number, y: number) => [number, number, number]) {
	const data = new Uint8ClampedArray(width * height * 4);
	for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set([...tone(x, y), 255], (y * width + x) * 4);
	return data;
}

describe("framing", () => {
	it("crops a wide photo to a square from the middle", () => {
		expect(cropRect({ width: 4000, height: 3000 }, { width: 600, height: 600 }, CENTRED)).toEqual({ x: 500, y: 0, width: 3000, height: 3000 });
	});
	it("zooms and moves without leaving the photo", () => {
		expect(cropRect({ width: 4000, height: 3000 }, { width: 600, height: 600 }, { zoom: 2, x: 1, y: 0 })).toEqual({ x: 2500, y: 0, width: 1500, height: 1500 });
		expect(cropRect({ width: 100, height: 100 }, { width: 10, height: 10 }, { zoom: 0.2, x: -3, y: 9 })).toEqual({ x: 0, y: 0, width: 100, height: 100 });
	});
	it("follows the finger", () => {
		// Dragging right by a tenth of a 3,000-pixel crop shows 300 pixels further left.
		const moved = dragFraming({ width: 4000, height: 3000 }, { width: 600, height: 600 }, CENTRED, 0.1, 0.1);
		expect(cropRect({ width: 4000, height: 3000 }, { width: 600, height: 600 }, moved).x).toBeCloseTo(200, 6);
		expect(moved.y).toBe(0.5);
	});
	it("fits a signature whole, centred on white", () => {
		expect(fitInside({ width: 1000, height: 250 }, { width: 140, height: 60 })).toEqual({ x: 0, y: 12.5, width: 140, height: 35 });
	});
});

describe("paper and ink", () => {
	// Gray paper that darkens to the right, with a dark stroke at x 60-139, y 40-59.
	const page = () => picture(200, 100, (x, y) => (x >= 60 && x < 140 && y >= 40 && y < 60 ? [30, 30, 90] : [200 - x / 5, 200 - x / 5, 195 - x / 5]));
	it("finds the writing", () => {
		const found = inkBounds(page(), 200, 100);
		expect(found).toEqual({ x: 56, y: 36, width: 88, height: 28 });
	});
	it("finds nothing on blank paper", () => {
		expect(inkBounds(picture(100, 100, () => [240, 240, 240]), 100, 100)).toBeNull();
	});
	it("whitens shaded paper and keeps blue ink blue", () => {
		const data = page();
		whitenPaper(data, 200, 100);
		const at = (x: number, y: number) => [...data.subarray((y * 200 + x) * 4, (y * 200 + x) * 4 + 3)];
		expect(at(5, 5)).toEqual([255, 255, 255]);
		expect(at(195, 95)).toEqual([255, 255, 255]);
		const [red, , blue] = at(100, 50);
		expect(red).toBeLessThan(90);
		expect(blue).toBeGreaterThan(red * 2);
	});
});

describe("growToShape", () => {
	const page = { width: 1000, height: 1000 };
	it("takes real paper from both sides to reach the shape of the box", () => {
		expect(growToShape({ x: 400, y: 300, width: 200, height: 400 }, { width: 200, height: 100 }, page)).toEqual({ x: 100, y: 300, width: 800, height: 400 });
	});
	it("slides along the edge instead of leaving the picture", () => {
		expect(growToShape({ x: 0, y: 300, width: 200, height: 400 }, { width: 100, height: 100 }, page)).toEqual({ x: 0, y: 300, width: 400, height: 400 });
	});
	it("stops at the size of the picture", () => {
		expect(growToShape({ x: 100, y: 0, width: 700, height: 900 }, { width: 300, height: 100 }, page)).toEqual({ x: 0, y: 0, width: 1000, height: 900 });
	});
});

describe("background", () => {
	const portrait = (left: [number, number, number], right = left) =>
		picture(100, 120, (x, y) => (y > 30 ? [120, 90, 70] : x < 50 ? left : right));
	it("judges the top corners", () => {
		expect(judgeBackground(portrait([250, 250, 250]), 100, 120)).toBe("white");
		expect(judgeBackground(portrait([215, 215, 218]), 100, 120)).toBe("light");
		expect(judgeBackground(portrait([120, 170, 230]), 100, 120)).toBe("coloured");
		expect(judgeBackground(portrait([40, 40, 45]), 100, 120)).toBe("dark");
		expect(judgeBackground(portrait([250, 250, 250], [150, 150, 150]), 100, 120)).toBe("uneven");
	});
});

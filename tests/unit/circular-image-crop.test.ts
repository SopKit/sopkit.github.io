import { describe, expect, test } from "bun:test";
import { centredView, clampView, dragView, nativeOutput, placePhoto, viewSide } from "../../src/lib/image/circle-crop";

const photo = { width: 1200, height: 900 };

describe("circle crop geometry", () => {
	test("the first view is the largest centred circle", () => {
		const view = centredView(photo);
		expect(viewSide(photo, view.zoom)).toBe(900);
		// On a 900 px canvas the photo keeps its size and loses 150 px on each side.
		expect(placePhoto(photo, view, 900)).toEqual({ x: -150, y: 0, width: 1200, height: 900, scale: 1 });
		expect(nativeOutput(photo, view.zoom)).toBe(900);
	});
	test("zoom 2 takes a circle half as wide", () => {
		expect(nativeOutput(photo, 2)).toBe(450);
		expect(placePhoto(photo, { zoom: 2, x: 600, y: 450 }, 450)).toEqual({ x: -375, y: -225, width: 1200, height: 900, scale: 1 });
	});
	test("dragging right shows more of the left side and stops at the edge", () => {
		// The preview is 300 px for 900 photo pixels, so 10 px of drag is 30 photo pixels.
		expect(dragView(photo, centredView(photo), 10, 0, 300).x).toBe(570);
		expect(dragView(photo, centredView(photo), 9999, 0, 300).x).toBe(450);
		expect(dragView(photo, centredView(photo), 0, 50, 300).y).toBe(450);
	});
	test("zooming out centres the photo and fits it inside the circle", () => {
		const view = clampView(photo, { zoom: 0.6, x: 0, y: 0 });
		expect([view.x, view.y]).toEqual([600, 450]);
		// 900 / 0.6 = 1500, exactly the photo's diagonal (1200, 900, 1500), so no corner is cut.
		expect(viewSide(photo, 0.6)).toBe(1500);
	});
	test("limits the zoom and the output size", () => {
		expect(clampView(photo, { zoom: 99, x: 0, y: 0 }).zoom).toBe(8);
		expect(nativeOutput({ width: 9000, height: 9000 }, 1)).toBe(4096);
	});
});

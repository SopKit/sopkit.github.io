import { describe, expect, it } from "bun:test";
import { layoutSprites, spriteCss, spriteJson } from "../../src/lib/image/sprite-layout";

const icons = [
	{ name: "Home Page.png", width: 32, height: 32 },
	{ name: "arrow.png", width: 64, height: 32 },
	{ name: "arrow.png", width: 16, height: 48 },
];

describe("sprite sheet", () => {
	it("uses cells of the largest picture and centers smaller ones", () => {
		const sheet = layoutSprites(icons, { columns: 2, gap: 2, maxSide: 0 });
		expect([sheet.width, sheet.height, sheet.cellWidth, sheet.cellHeight]).toEqual([130, 98, 64, 48]);
		expect(sheet.frames.map(({ x, y, width, height }) => [x, y, width, height])).toEqual([[16, 8, 32, 32], [66, 8, 64, 32], [24, 50, 16, 48]]);
	});
	it("packs equal animation frames without waste", () => {
		const frames = Array.from({ length: 6 }, (_, index) => ({ name: `run-${index}.png`, width: 48, height: 64 }));
		const sheet = layoutSprites(frames, { columns: 6, gap: 0, maxSide: 0 });
		expect([sheet.width, sheet.height]).toEqual([288, 64]);
		expect(sheet.frames[5].x).toBe(240);
	});
	it("shrinks but never enlarges", () => {
		const sheet = layoutSprites([{ name: "big.png", width: 400, height: 200 }, icons[0]], { columns: 4, gap: 0, maxSide: 100 });
		expect(sheet.frames.map(({ width, height }) => [width, height])).toEqual([[100, 50], [32, 32]]);
	});
	it("gives every picture its own class and key", () => {
		const sheet = layoutSprites(icons, { columns: 4, gap: 0, maxSide: 0 });
		expect(sheet.frames.map((frame) => frame.className)).toEqual(["sprite-home-page", "sprite-arrow", "sprite-arrow-2"]);
		expect(Object.keys(JSON.parse(spriteJson(sheet)).frames)).toEqual(["Home Page.png", "arrow.png", "arrow.png-2"]);
	});
	it("writes offsets that match the sheet", () => {
		const sheet = layoutSprites(icons, { columns: 2, gap: 2, maxSide: 0 });
		expect(spriteCss(sheet)).toContain(".sprite-arrow { width: 64px; height: 32px; background-position: -66px -8px; }");
		const json = JSON.parse(spriteJson(sheet));
		expect(json.frames["arrow.png"].frame).toEqual({ x: 66, y: 8, w: 64, h: 32 });
		expect(json.meta.size).toEqual({ w: 130, h: 98 });
	});
});

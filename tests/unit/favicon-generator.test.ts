import { describe, expect, test } from "bun:test";
import { buildIco, firstCharacters, fitInside, headTags, ICO_SIZES, webManifest } from "../../src/lib/image/favicon";
import { encodePng, readIconFile } from "../../src/lib/image/ico";

const square = (size: number) => encodePng(new Uint8Array(size * size * 4).fill(200), size, size);

describe("favicon.ico", () => {
	const file = buildIco(ICO_SIZES.map((size) => ({ size, png: square(size) })));
	test("starts with the icon signature, not a PNG one", () => {
		expect([...file.slice(0, 6)]).toEqual([0, 0, 1, 0, 3, 0]);
	});
	test("the site's own icon reader finds 48, 32 and 16 pixel pictures", () => {
		const { kind, pictures, skipped } = readIconFile(file);
		expect(kind).toBe("icon");
		expect(skipped).toBe(0);
		expect(pictures.map(({ width, height }) => [width, height])).toEqual([[48, 48], [32, 32], [16, 16]]);
	});
	test("256 is stored as 0, as the format requires", () => {
		const large = buildIco([{ size: 256, png: square(256) }]);
		expect(large[6]).toBe(0);
		expect(readIconFile(large).pictures[0].width).toBe(256);
	});
	test("refuses sizes the format cannot hold", () => {
		expect(() => buildIco([{ size: 512, png: square(16) }])).toThrow("1 to 256");
		expect(() => buildIco([])).toThrow("at least one");
	});
});

describe("tags and manifest", () => {
	test("the SVG line appears only when there is an SVG", () => {
		expect(headTags({ svg: false })).not.toContain("favicon.svg");
		expect(headTags({ svg: true })).toContain('href="/favicon.svg" type="image/svg+xml"');
	});
	test("manifest is valid JSON with a short name of 12 characters or fewer", () => {
		const manifest = JSON.parse(webManifest("Sharma Sweets and Snacks", "#aa0000"));
		expect(manifest.name).toBe("Sharma Sweets and Snacks");
		expect(manifest.short_name).toBe("Sharma Sweet");
		expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(["192x192", "512x512"]);
	});
});

describe("drawing helpers", () => {
	test("a wide logo is centred, not stretched", () => {
		expect(fitInside(200, 100, 100, 0)).toEqual({ x: 0, y: 25, width: 100, height: 50 });
		expect(fitInside(200, 100, 100, 10)).toEqual({ x: 10, y: 30, width: 80, height: 40 });
	});
	test("an emoji made of several code points stays whole", () => {
		expect(firstCharacters("👨‍👩‍👧 family", 1)).toBe("👨‍👩‍👧");
		expect(firstCharacters("  abcd", 3)).toBe("abc");
	});
});

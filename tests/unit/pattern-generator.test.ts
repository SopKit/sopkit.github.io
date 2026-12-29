import { describe, expect, test } from "bun:test";
import { farthestCorner, hslHex, mesh, meshSvg } from "@/lib/css/lab/mesh";
import { gradientStart, pattern, PATTERNS } from "@/lib/css/lab/pattern";
import { blobRadius, noise, noiseSvg } from "@/lib/css/lab/shapes";

describe("patterns", () => {
	test("a CSS gradient starts where the specification says", () => {
		// 90deg runs left to right over the full width; 45deg starts in the bottom left corner of a square.
		const across = gradientStart(90, 400, 200);
		expect(across.x).toBeCloseTo(0);
		expect(across.y).toBeCloseTo(100);
		expect(across.length).toBeCloseTo(400);
		const diagonal = gradientStart(45, 100, 100);
		expect(diagonal.x).toBeCloseTo(0);
		expect(diagonal.y).toBeCloseTo(100);
		expect(diagonal.length).toBeCloseTo(141.42, 2);
	});
	test("a line is never wider than its repeat", () => {
		expect(pattern.build({ ...pattern.defaults, pattern: "grid", size: 10, weight: 80 }).css).toContain("#9c49eb 10px");
	});
	test("every pattern has CSS and a drawing of the asked size", () => {
		for (const name of Object.keys(PATTERNS)) {
			const values = { ...pattern.defaults, pattern: name, width: 640, height: 360 };
			expect(pattern.build(values).css).toMatch(/^\.pattern \{\n {2}background-color: #221b47;\n {2}background-image: /);
			const image = pattern.image?.(values);
			expect(image?.svg).toContain('width="640" height="360"');
			expect(image?.svg).not.toMatch(/NaN|undefined/);
		}
	});
});

describe("mesh", () => {
	test("spread counts to the farthest corner", () => {
		expect(farthestCorner(0, 0, 300, 400)).toBe(500);
		expect(farthestCorner(150, 200, 300, 400)).toBe(250);
	});
	test("the first spot is the top layer in the code and the last one painted in the drawing", () => {
		const css = mesh.build(mesh.defaults).css;
		expect(css.indexOf("#9c49eb")).toBeLessThan(css.indexOf("#f59352"));
		const svg = meshSvg(mesh.defaults, 1200, 630);
		expect(svg.indexOf("#f59352")).toBeLessThan(svg.indexOf("#9c49eb"));
	});
	test("hues", () => {
		expect(hslHex(0, 100, 50)).toBe("#ff0000");
		expect(hslHex(120, 100, 25)).toBe("#008000");
	});
});

describe("blob and noise", () => {
	test("the radii of each side add up to 100%", () => {
		const [across, down] = blobRadius({ top: 68, right: 64, bottom: 42, left: 38 }).split(" / ").map((part) => part.split(" ").map(Number.parseFloat));
		expect(across).toEqual([68, 32, 58, 42]);
		expect(down).toEqual([38, 64, 36, 62]);
		expect(across[0] + across[1]).toBe(100);
		expect(across[2] + across[3]).toBe(100);
		expect(down[0] + down[3]).toBe(100);
		expect(down[1] + down[2]).toBe(100);
	});
	test("the noise filter covers exactly the tile, so the repeats join", () => {
		const svg = noiseSvg({ type: "fractalNoise", frequency: 0.8, octaves: 3, seed: 7, strength: 35, gray: true, tile: 200 });
		expect(svg).toContain('<filter id="n" x="0" y="0" width="100%" height="100%">');
		expect(svg).toContain('stitchTiles="stitch"');
	});
	test("few waves in a tile are reported", () => {
		expect(noise.build({ ...noise.defaults, frequency: 0.01 }).notes.some(({ tone }) => tone === "warn")).toBe(true);
	});
});

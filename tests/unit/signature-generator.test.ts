import { describe, expect, it } from "bun:test";
import {
	alphaBounds,
	buildSvg,
	fitJpegQuality,
	fitPngLevels,
	formatBytes,
	parseSettings,
	planLayout,
	quantizeAlpha,
} from "@/lib/signature/export";
import { inflateSync, deflateSync } from "node:zlib";
import { bitDepth, encodeInkPng } from "@/lib/signature/png";
import { buildStyles, cleanName, detectFonts, needsOtherScript } from "@/lib/signature/fonts";
import {
	EMPTY_HISTORY,
	inkBounds,
	normalizePressure,
	pressureFactor,
	pushHistory,
	redo,
	sampleStroke,
	speedFactor,
	splitAtSharpTurns,
	strokeToPath,
	underlineStroke,
	undo,
	type InkStroke,
} from "@/lib/signature/strokes";

const flat = { width: 10, variable: false };

/** A straight horizontal line drawn at a constant `speed` in units per ms. */
const line = (length: number, speed = 1, pressure: number | null = null): InkStroke =>
	Array.from({ length: length / 5 + 1 }, (_, i) => ({ x: 100 + i * 5, y: 50, t: (i * 5) / speed, pressure }));

const circle = (radius: number): InkStroke =>
	Array.from({ length: 41 }, (_, i) => ({ x: 200 + radius * Math.cos((i / 40) * 2 * Math.PI), y: 200 + radius * Math.sin((i / 40) * 2 * Math.PI), t: i * 10, pressure: null }));

/** Minimal reader for the M, l, q, a and z commands the generator writes. */
function flatten(d: string): [number, number][][] {
	const polygons: [number, number][][] = [];
	let current: [number, number][] = [];
	let at: [number, number] = [0, 0];
	for (const [, command, rest] of d.matchAll(/([Mlqaz])([^Mlqaz]*)/g)) {
		const n = rest.trim().split(/\s+/).filter(Boolean).map(Number);
		const [fx, fy] = at;
		if (command === "M") {
			at = [n[0], n[1]];
			current = [at];
		} else if (command === "l") {
			at = [fx + n[0], fy + n[1]];
			current.push(at);
		} else if (command === "q") {
			at = [fx + n[2], fy + n[3]];
			for (let s = 1; s <= 6; s++) {
				const u = s / 6;
				current.push([fx + 2 * u * (1 - u) * n[0] + u * u * n[2], fy + 2 * u * (1 - u) * n[1] + u * u * n[3]]);
			}
		} else if (command === "a") {
			// Every arc is a clockwise half turn (on screen) between opposite points.
			at = [fx + n[5], fy + n[6]];
			const cx = (fx + at[0]) / 2;
			const cy = (fy + at[1]) / 2;
			const r = Math.hypot(fx - cx, fy - cy);
			const start = Math.atan2(fy - cy, fx - cx);
			for (let s = 1; s <= 16; s++) current.push([cx + r * Math.cos(start + (Math.PI * s) / 16), cy + r * Math.sin(start + (Math.PI * s) / 16)]);
		} else {
			polygons.push(current);
			current = [];
		}
	}
	return polygons;
}

function winding(polygons: [number, number][][], x: number, y: number): number {
	let count = 0;
	for (const poly of polygons) {
		poly.forEach(([ax, ay], i) => {
			const [bx, by] = poly[(i + 1) % poly.length];
			const side = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
			if (ay <= y && by > y && side > 0) count++;
			else if (ay > y && by <= y && side < 0) count--;
		});
	}
	return count;
}

describe("stroke geometry", () => {
	it("gives a flat pen the nominal width and round ends", () => {
		const b = inkBounds([line(100)], flat);
		expect(b?.minX).toBeCloseTo(95, 9);
		expect(b?.minY).toBeCloseTo(45, 9);
		expect(b?.maxX).toBeCloseTo(205, 9);
		expect(b?.maxY).toBeCloseTo(55, 9);
	});

	it("makes fast strokes thinner than slow ones and hard pressure wider", () => {
		const pen = { width: 10, variable: true };
		const height = (s: InkStroke) => {
			const b = inkBounds([s], pen);
			return b ? b.maxY - b.minY : 0;
		};
		expect(height(line(300, 6))).toBeLessThan(height(line(300, 0.3)) * 0.75);
		expect(height(line(300, 1, 0.9))).toBeGreaterThan(height(line(300, 1, 0.2)) * 2);
		expect(pressureFactor(0.5)).toBeCloseTo(1, 10);
		expect(speedFactor(0)).toBeGreaterThan(speedFactor(3));
	});

	it("draws a tap as a dot", () => {
		const dot: InkStroke = [{ x: 10, y: 20, t: 0, pressure: null }];
		expect(strokeToPath(dot, flat)).toBe("M5 20a5 5 0 0 1 10 0a5 5 0 0 1 -10 0z");
		expect(inkBounds([dot], flat)).toEqual({ minX: 5, minY: 15, maxX: 15, maxY: 25 });
	});

	it("returns nothing for no ink", () => {
		expect(strokeToPath([], flat)).toBe("");
		expect(inkBounds([], flat)).toBeNull();
	});

	it("splits at a hairpin and leaves a gentle curve whole", () => {
		const hairpin: InkStroke = [...line(100), ...line(100).reverse().slice(1)].map((p, i) => ({ ...p, t: i * 10 }));
		expect(splitAtSharpTurns(sampleStroke(hairpin, flat)).length).toBeGreaterThan(1);
		expect(splitAtSharpTurns(sampleStroke(circle(100), flat))).toHaveLength(1);
	});

	it("fills every point near the centre line, even in loops tighter than the pen", () => {
		const zigzag: InkStroke = Array.from({ length: 60 }, (_, i) => ({ x: 100 + i * 4, y: 100 + (i % 6 < 3 ? i % 6 : 6 - (i % 6)) * 12, t: i * 8, pressure: null }));
		for (const [stroke, width] of [[circle(6), 20], [circle(30), 12], [zigzag, 14]] as const) {
			const pen = { width, variable: false };
			const polygons = flatten(strokeToPath(stroke, pen));
			for (const s of sampleStroke(stroke, pen)) {
				for (let a = 0; a < 8; a++) {
					const x = s.x + s.r * 0.8 * Math.cos((a * Math.PI) / 4);
					const y = s.y + s.r * 0.8 * Math.sin((a * Math.PI) / 4);
					expect(winding(polygons, x + 0.0013, y + 0.0017)).toBeGreaterThan(0);
				}
			}
		}
	});

	it("keeps the thinned outline half a pen width from the full centre line", () => {
		for (const radius of [15, 60, 300]) {
			const centre = sampleStroke(circle(radius), flat);
			for (const [x, y] of flatten(strokeToPath(circle(radius), flat)).flat()) {
				const gap = Math.min(
					...centre.slice(1).map((b, i) => {
						const a = centre[i];
						const [dx, dy] = [b.x - a.x, b.y - a.y];
						const u = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
						return Math.hypot(x - a.x - u * dx, y - a.y - u * dy);
					}),
				);
				expect(gap).toBeLessThan(5.15);
				// The closed circle overlaps at its start, so only the end caps may sit closer in.
				if (Math.hypot(x - 200 - radius, y - 200) > 12) expect(gap).toBeGreaterThan(4.85);
			}
		}
	});

	it("ignores the constant 0.5 of a stylus without a pressure sensor", () => {
		expect(normalizePressure(line(20, 1, 0.5)).every((p) => p.pressure === null)).toBe(true);
		expect(normalizePressure(line(20, 1, 0.31))[0].pressure).toBe(0.31);
	});

	it("places the underline below the text and within its width", () => {
		const text = { minX: 0, minY: 0, maxX: 400, maxY: 100 };
		expect(underlineStroke(text, "none")).toBeNull();
		for (const kind of ["line", "swoosh"] as const) {
			const stroke = underlineStroke(text, kind) as InkStroke;
			expect(stroke.every((p) => p.x >= 0 && p.x <= 400)).toBe(true);
			expect(stroke[0].y).toBeGreaterThan(100);
		}
	});
});

describe("undo and redo", () => {
	it("walks back through strokes and a clear, and forgets redo after new ink", () => {
		const a = line(10);
		const b = line(20);
		let h = pushHistory(EMPTY_HISTORY, [a]);
		h = pushHistory(h, [a, b]);
		h = pushHistory(h, []);
		h = undo(h);
		expect(h.present).toEqual([a, b]);
		h = undo(undo(undo(h)));
		expect(h.present).toEqual([]);
		h = redo(h);
		expect(h.present).toEqual([a]);
		h = pushHistory(h, [b]);
		expect(h.future).toHaveLength(0);
		expect(redo(h)).toBe(h);
	});
});

describe("output layout", () => {
	const bounds = { minX: 100, minY: 50, maxX: 500, maxY: 150 };

	it("follows the ink's shape when no height is set", () => {
		// 400 x 100 ink in 420 - 2 x 10 = 400 px: scale 1, height 100 + 20.
		expect(planLayout({ bounds, width: 420, height: null, margin: 10 })).toEqual({ width: 420, height: 120, scale: 1, dx: -90, dy: -40 });
	});

	it("centres without stretching in a fixed box", () => {
		const l = planLayout({ bounds, width: 350, height: 150, margin: 5 });
		expect(l.scale).toBeCloseTo(0.85, 10); // 340 / 400, narrower limit than 140 / 100
		expect(bounds.minX * l.scale + l.dx).toBeCloseTo(5, 10);
		expect(bounds.minY * l.scale + l.dy).toBeCloseTo((150 - 85) / 2, 10);
		const tall = planLayout({ bounds, width: 1000, height: 60, margin: 0 });
		expect(tall.scale).toBeCloseTo(0.6, 10);
	});

	it("caps the automatic height for a vertical line", () => {
		expect(planLayout({ bounds: { minX: 0, minY: 0, maxX: 4, maxY: 400 }, width: 600, height: null, margin: 10 }).height).toBe(4000);
	});

	it("writes an SVG whose size and ink match the layout", () => {
		const stroke = line(100);
		const layout = planLayout({ bounds: inkBounds([stroke], flat) as typeof bounds, width: 240, height: null, margin: 10 });
		const svg = buildSvg([stroke], flat, layout, "#1d3fb8");
		expect(svg).toContain('width="240" height="40" viewBox="0 0 240 40"');
		expect(svg).toContain('fill="#1d3fb8"');
		const xs = flatten(svg.match(/ d="([^"]+)"/)?.[1] ?? "").flat().map((p) => p[0]);
		expect(Math.min(...xs)).toBeCloseTo(10, 1);
		expect(Math.max(...xs)).toBeCloseTo(230, 1);
		expect(buildSvg([stroke], flat, layout, '"><script>')).not.toContain("script");
	});
});

describe("settings", () => {
	const ok = { width: "350", height: "", margin: "5", maxKb: "", minKb: "" };

	it("reads limits so the file passes whichever size a KB is", () => {
		expect(parseSettings({ ...ok, height: "150", maxKb: "20", minKb: "10" })).toEqual({
			settings: { width: 350, height: 150, margin: 5, maxBytes: 20000, minBytes: 10240 },
		});
	});

	it("explains unusable values", () => {
		for (const bad of [
			{ width: "" },
			{ width: "5" },
			{ width: "9000" },
			{ height: "3" },
			{ margin: "-1" },
			{ margin: "175" },
			{ maxKb: "0" },
			{ maxKb: "20", minKb: "20" },
		]) {
			expect(parseSettings({ ...ok, ...bad })).toHaveProperty("error");
		}
	});
});

describe("file size limits", () => {
	it("finds the best JPEG quality under the limit", async () => {
		const tried: number[] = [];
		const encode = async (q: number) => {
			tried.push(q);
			return { size: q * 100, q };
		};
		const r = await fitJpegQuality(encode, 6150);
		expect(r).toEqual({ file: { size: 6100, q: 61 }, setting: 61, fits: true });
		expect(tried.length).toBeLessThanOrEqual(9);
		expect((await fitJpegQuality(encode, null)).setting).toBe(95);
		expect((await fitJpegQuality(encode, 100)).fits).toBe(false);
	});

	it("steps PNG opacity down only as far as needed", async () => {
		const encode = async (levels: number) => ({ size: levels * 10 });
		expect((await fitPngLevels(encode, 100)).setting).toBe(8);
		expect((await fitPngLevels(encode, null)).setting).toBe(256);
		expect(await fitPngLevels(encode, 5)).toEqual({ file: { size: 20 }, setting: 2, fits: false });
	});

	it("rounds opacity and finds the ink box in pixels", () => {
		const px = new Uint8ClampedArray(4 * 4 * 3);
		px[(1 * 4 + 2) * 4 + 3] = 200;
		px[(2 * 4 + 1) * 4 + 3] = 90;
		expect(alphaBounds(px, 4, 3)).toEqual({ minX: 1, minY: 1, maxX: 3, maxY: 3 });
		quantizeAlpha(px, 2);
		expect(px[(1 * 4 + 2) * 4 + 3]).toBe(255);
		expect(px[(2 * 4 + 1) * 4 + 3]).toBe(0);
		expect(alphaBounds(new Uint8ClampedArray(16), 2, 2)).toBeNull();
	});

	it("states sizes in KB and bytes", () => {
		expect(formatBytes(740)).toBe("740 bytes");
		expect(formatBytes(19876)).toBe("19.9 KB (19,876 bytes)");
	});
});

describe("ink PNG writer", () => {
	const chunks = (png: Uint8Array) => {
		const out: Record<string, Uint8Array> = {};
		const view = new DataView(png.buffer, png.byteOffset);
		for (let p = 8; p < png.length; ) {
			const size = view.getUint32(p);
			const type = new TextDecoder().decode(png.subarray(p + 4, p + 8));
			out[type] = png.subarray(p + 8, p + 8 + size);
			expect(view.getUint32(p + 8 + size)).toBe(Bun.hash.crc32(png.subarray(p + 4, p + 8 + size)));
			p += size + 12;
		}
		return out;
	};
	const deflate = async (raw: Uint8Array) => new Uint8Array(deflateSync(raw));

	it("stores opacity exactly at 256 levels in the ink colour", async () => {
		const alpha = new Uint8Array([0, 128, 255, 7, 200, 64]);
		const png = await encodeInkPng({ alpha, width: 3, height: 2, color: "#1d3fb8" }, 256, deflate);
		const c = chunks(png);
		expect(Object.keys(c)).toEqual(["IHDR", "PLTE", "tRNS", "IDAT", "IEND"]);
		expect([...c.IHDR]).toEqual([0, 0, 0, 3, 0, 0, 0, 2, 8, 3, 0, 0, 0]);
		expect([...c.PLTE.subarray(0, 6)]).toEqual([0x1d, 0x3f, 0xb8, 0x1d, 0x3f, 0xb8]);
		expect([...inflateSync(c.IDAT)]).toEqual([0, 0, 128, 255, 0, 7, 200, 64]);
		expect([...c.tRNS]).toEqual(Array.from({ length: 256 }, (_, i) => i));
	});

	it("packs fewer levels into fewer bits, left to right", async () => {
		expect([2, 4, 8, 16, 256].map(bitDepth)).toEqual([1, 2, 4, 4, 8]);
		const alpha = new Uint8Array([255, 0, 255, 0, 0, 0, 0, 255, 255]);
		const one = chunks(await encodeInkPng({ alpha, width: 9, height: 1, color: "#000000" }, 2, deflate));
		expect([...inflateSync(one.IDAT)]).toEqual([0, 0b10100001, 0b10000000]);
		expect([...one.tRNS]).toEqual([0, 255]);
		const two = chunks(await encodeInkPng({ alpha: new Uint8Array([0, 85, 170, 255, 255]), width: 5, height: 1, color: "#000000" }, 4, deflate));
		expect([...inflateSync(two.IDAT)]).toEqual([0, 0b00011011, 0b11000000]);
	});
});

describe("handwriting fonts", () => {
	/** Fake text engine: known families have a width, others use the next in the list. */
	const engine = (installed: Record<string, number>) => (list: string) => {
		for (const f of list.split(",").map((s) => s.trim().replace(/["']/g, ""))) if (f in installed) return installed[f];
		return installed.serif;
	};
	const base = { serif: 100, "sans-serif": 110, monospace: 150, "system-ui": 111 };

	it("lists only installed faces, once each", () => {
		const found = detectFonts(engine({ ...base, "Segoe Script": 133, "Ink Free": 90, cursive: 95, "Comic Sans MS": 95 }));
		expect(found.map((f) => f.family)).toEqual(["Segoe Script", "Ink Free"]);
	});

	it("uses the generic cursive face when it is a real one", () => {
		expect(detectFonts(engine({ ...base, cursive: 88 })).map((f) => f.family)).toEqual(["cursive"]);
		expect(detectFonts(engine(base))).toEqual([]);
	});

	it("adds shaped versions only when a device has few fonts", () => {
		const f = (n: number) => Array.from({ length: n }, (_, i) => ({ family: `F${i}`, label: `F${i}` }));
		expect([0, 1, 2, 3, 4, 5, 9].map((n) => buildStyles(f(n)).length)).toEqual([0, 4, 8, 6, 8, 5, 9]);
		expect(new Set(buildStyles(f(4)).map((s) => s.id)).size).toBe(8);
	});

	it("flags names outside Latin script and tidies input", () => {
		expect(needsOtherScript("José Łukasz O’Neil")).toBe(false);
		expect(needsOtherScript("रिया शर्मा")).toBe(true);
		expect(cleanName("Riya\nSharma")).toBe("Riya Sharma");
		expect(cleanName("x".repeat(99))).toHaveLength(60);
	});
});

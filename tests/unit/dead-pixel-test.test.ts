import { describe, expect, it } from "bun:test";
import { diagnosePixel, dotOnScreen, LIGHT_NAMES } from "@/lib/device/dead-pixel-diagnosis";
import { clampPatch, clockText, fillNoise, FLASH_AREA_LIMIT, FLASH_SIZES, patchKeyMove } from "@/lib/device/dead-pixel-flasher";
import { actionForKey, COLOR_SCREENS, drawPattern, gradientSteps, gridLines, stepScreen, TEST_SCREENS } from "@/lib/device/dead-pixel-screens";
import { holdWakeLock } from "@/lib/device/dead-pixel-wake-lock";

const light = (name: (typeof LIGHT_NAMES)[number]) => LIGHT_NAMES.indexOf(name);

describe("test screens", () => {
	it("has the nine colours at full strength", () => {
		expect(COLOR_SCREENS.map((s) => [s.name, ...s.color])).toEqual([
			["Black", 0, 0, 0],
			["White", 255, 255, 255],
			["Red", 255, 0, 0],
			["Green", 0, 255, 0],
			["Blue", 0, 0, 255],
			["Cyan", 0, 255, 255],
			["Magenta", 255, 0, 255],
			["Yellow", 255, 255, 0],
			["50% grey", 128, 128, 128],
		]);
	});
	it("steps round in both directions", () => {
		expect(stepScreen(0, -1)).toBe(TEST_SCREENS.length - 1);
		expect(stepScreen(TEST_SCREENS.length - 1, 1)).toBe(0);
	});
	it("maps keys to actions", () => {
		expect(actionForKey(" ")).toEqual({ type: "step", by: 1 });
		expect(actionForKey("ArrowLeft")).toEqual({ type: "step", by: -1 });
		expect(actionForKey("9")).toEqual({ type: "go", index: 8 });
		expect(actionForKey("Escape")).toEqual({ type: "exit" });
		expect(actionForKey("0")).toBeNull();
		expect(actionForKey("x")).toBeNull();
	});
});

describe("pattern geometry", () => {
	it("puts grid lines on both edges without doubling the last one", () => {
		expect(gridLines(100, 32)).toEqual([0, 32, 64, 96, 99]);
		expect(gridLines(65, 32)).toEqual([0, 32, 64]);
		expect(gridLines(1, 32)).toEqual([0]);
	});
	it("gives each of 256 levels an equal share of a wide screen", () => {
		const steps = gradientSteps(2560);
		expect(steps).toHaveLength(256);
		expect(steps.every((s, i) => s.level === i && s.end - s.start === 10)).toBe(true);
	});
	it("covers any width exactly, from black to white", () => {
		for (const width of [1366, 1920, 1125, 100]) {
			const steps = gradientSteps(width);
			expect(steps[0].start).toBe(0);
			expect(steps[steps.length - 1].end).toBe(width);
			expect(steps.every((s, i) => i === 0 || s.start === steps[i - 1].end)).toBe(true);
		}
	});
	it("draws grid lines exactly one pixel wide at whole pixels", () => {
		const rects: number[][] = [];
		const ctx = { fillStyle: "", fillRect: (...r: number[]) => rects.push(r) } as unknown as CanvasRenderingContext2D;
		drawPattern(ctx, "grid", 40, 34);
		expect(rects).toEqual([[0, 0, 40, 34], [0, 0, 1, 34], [32, 0, 1, 34], [39, 0, 1, 34], [0, 0, 40, 1], [0, 32, 40, 1], [0, 33, 40, 1]]);
	});
});

describe("diagnosis", () => {
	it("recognises a dead and a hot pixel", () => {
		const dead = diagnosePixel(light("Black"), light("Black"));
		expect(dead.kind).toBe("dead");
		expect(dead.appearance.every((a) => a.dot === light("Black"))).toBe(true);
		const hot = diagnosePixel(light("White"), light("White"));
		expect(hot.kind).toBe("hot");
		expect(hot.appearance.every((a) => a.dot === light("White"))).toBe(true);
	});
	it("follows additive colour mixing for a red part stuck on", () => {
		const d = diagnosePixel(light("Red"), light("White"));
		expect(d.title).toBe("Stuck pixel: red always on");
		const look = Object.fromEntries(d.appearance.map((a) => [a.screen, LIGHT_NAMES[a.dot]]));
		expect(look).toEqual({
			Black: "Red", White: "White", Red: "Red", Green: "Yellow", Blue: "Magenta", Cyan: "White", Magenta: "Magenta", Yellow: "Yellow",
		});
	});
	it("reads a cyan dot on white as a missing red part", () => {
		const d = diagnosePixel(light("Black"), light("Cyan"));
		expect(d.kind).toBe("stuck-off");
		expect(d.title).toContain("red always off");
		expect(dotOnScreen(light("Red"), 0, light("Red"))).toBe(light("Black"));
	});
	it("handles mixed faults, no fault, and answers no pixel can give", () => {
		expect(diagnosePixel(light("Red"), light("Yellow")).title).toBe("Stuck pixel: red always on, blue always off");
		expect(diagnosePixel(light("Black"), light("White")).kind).toBe("none");
		expect(diagnosePixel(light("White"), light("Black")).kind).toBe("not-a-pixel");
		expect(diagnosePixel(light("Red"), light("Cyan")).kind).toBe("not-a-pixel");
	});
	it("names several parts in words", () => {
		expect(diagnosePixel(light("Magenta"), light("White")).title).toBe("Stuck pixel: red and blue always on");
	});
});

describe("flashing patch", () => {
	it("stays under a quarter of 341 x 256 pixels", () => {
		expect(FLASH_AREA_LIMIT).toBe(21824);
		for (const size of FLASH_SIZES) expect(size * size).toBeLessThan(FLASH_AREA_LIMIT);
	});
	it("cannot leave the screen", () => {
		expect(clampPatch({ x: -5, y: 900 }, 100, 800, 600)).toEqual({ x: 0, y: 500 });
		expect(clampPatch({ x: 10, y: 10 }, 100, 80, 600)).toEqual({ x: 0, y: 10 });
	});
	it("moves by arrow keys, one pixel at a time when fine", () => {
		expect(patchKeyMove("ArrowUp", false)).toEqual({ x: 0, y: -20 });
		expect(patchKeyMove("ArrowRight", true)).toEqual({ x: 1, y: 0 });
		expect(patchKeyMove("a", true)).toBeNull();
	});
	it("fills opaque noise that is about half on in every channel and changes each time", () => {
		const a = new Uint8ClampedArray(100 * 100 * 4);
		const b = new Uint8ClampedArray(a.length);
		fillNoise(b, fillNoise(a, 7));
		const on = [0, 0, 0];
		let same = 0;
		for (let i = 0; i < a.length; i += 4) {
			expect(a[i + 3]).toBe(255);
			for (let c = 0; c < 3; c++) if (a[i + c] === 255) on[c]++;
			if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]) same++;
		}
		for (const count of on) expect(Math.abs(count - 5000)).toBeLessThan(300);
		expect(same).toBeLessThan(1500);
	});
	it("shows time left", () => {
		expect(clockText(545)).toBe("9:05");
		expect(clockText(0.4)).toBe("0:01");
		expect(clockText(-3)).toBe("0:00");
	});
});

describe("wake lock", () => {
	const fakeHost = () => {
		const target = new EventTarget();
		const log: string[] = [];
		const document = {
			visibilityState: "visible" as DocumentVisibilityState,
			addEventListener: target.addEventListener.bind(target),
			removeEventListener: target.removeEventListener.bind(target),
		};
		const request = async () => {
			log.push("request");
			return { release: async () => void log.push("release") };
		};
		return { log, target, host: { document, request } };
	};
	const settle = () => new Promise((r) => setTimeout(r, 0));

	it("asks again when the page is shown again, and lets go at the end", async () => {
		const { log, target, host } = fakeHost();
		const stop = holdWakeLock(host, () => {});
		await settle();
		host.document.visibilityState = "hidden";
		target.dispatchEvent(new Event("visibilitychange"));
		host.document.visibilityState = "visible";
		target.dispatchEvent(new Event("visibilitychange"));
		await settle();
		stop();
		target.dispatchEvent(new Event("visibilitychange"));
		await settle();
		expect(log).toEqual(["request", "request", "release"]);
	});
	it("releases a lock that arrives after the test has ended", async () => {
		const { log, host } = fakeHost();
		holdWakeLock(host, () => {})();
		await settle();
		expect(log).toEqual(["request", "release"]);
	});
	it("does nothing without the API and reports a refusal", async () => {
		const { host } = fakeHost();
		const states: boolean[] = [];
		holdWakeLock({ document: host.document }, (held) => states.push(held))();
		const stop = holdWakeLock({ ...host, request: () => Promise.reject(new Error("low battery")) }, (held) => states.push(held));
		await settle();
		stop();
		expect(states).toEqual([false]);
	});
});

import { describe, expect, it } from "bun:test";
import { buttonName, controllerFamily, parseGamepadId, stickPairs } from "@/lib/device/gamepad-info";
import {
	RIM_SECTORS,
	XINPUT_DEAD_ZONE,
	addToRim,
	deadZoneFor,
	emptyRim,
	measureCircularity,
	measureDrift,
	measureUpdateRate,
	rimCoverage,
} from "@/lib/device/gamepad-math";

/** Walk once around a shape whose radius depends on the angle. */
function trace(radius: (angle: number) => number, steps = 720) {
	const rim = emptyRim();
	for (let i = 0; i < steps; i++) {
		const a = (i / steps) * 2 * Math.PI;
		addToRim(rim, { x: Math.cos(a) * radius(a), y: Math.sin(a) * radius(a) });
	}
	return rim;
}

describe("stick drift", () => {
	it("measures a 3-4-5 offset", () => {
		const r = measureDrift(Array.from({ length: 10 }, () => ({ x: 0.03, y: -0.04 })));
		expect(r?.average).toBeCloseTo(0.05, 9);
		expect(r?.maximum).toBeCloseTo(0.05, 9);
		expect(r?.rest.x).toBeCloseTo(0.03, 9);
		expect(r?.rest.y).toBeCloseTo(-0.04, 9);
		expect(r?.wobble).toBeCloseTo(0, 9);
		expect(r?.deadZonePercent).toBe(6);
	});

	it("averages distance, so jitter around the centre does not cancel out", () => {
		const r = measureDrift([{ x: 0.1, y: 0 }, { x: -0.1, y: 0 }, { x: 0, y: 0.04 }, { x: 0, y: -0.04 }]);
		expect(r?.average).toBeCloseTo(0.07, 9);
		expect(r?.maximum).toBeCloseTo(0.1, 9);
		expect(r?.rest).toEqual({ x: 0, y: 0 });
		expect(r?.deadZonePercent).toBe(11);
	});

	it("asks for a dead zone strictly above the offset, without float noise", () => {
		expect(deadZoneFor(0)).toBe(0);
		expect(deadZoneFor(0.004)).toBe(1);
		expect(deadZoneFor(0.07)).toBe(8);
		expect(deadZoneFor(0.29)).toBe(30);
		expect(deadZoneFor(0.0701)).toBe(8);
		expect(deadZoneFor(1.4)).toBe(100);
	});

	it("reports nothing without samples", () => {
		expect(measureDrift([])).toBeNull();
	});

	it("carries the XInput.h dead zones", () => {
		expect(XINPUT_DEAD_ZONE.left).toBeCloseTo(0.2395, 4);
		expect(XINPUT_DEAD_ZONE.right).toBeCloseTo(0.2652, 4);
	});
});

describe("circularity", () => {
	it("finds no error in a perfect circle", () => {
		const c = measureCircularity(trace(() => 1));
		expect(c?.averageError).toBeCloseTo(0, 6);
		expect(c?.bias).toBeCloseTo(0, 6);
	});

	it("reports a short stick as 10% with a negative bias", () => {
		const c = measureCircularity(trace(() => 0.9));
		expect(c?.averageError).toBeCloseTo(0.1, 6);
		expect(c?.bias).toBeCloseTo(-0.1, 6);
	});

	it("matches the closed form for a square: (4/π)·ln(1+√2) − 1 = 12.2%", () => {
		const square = (a: number) => 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
		const c = measureCircularity(trace(square, 7200));
		const exact = (4 / Math.PI) * Math.log(1 + Math.SQRT2) - 1;
		expect(exact).toBeCloseTo(0.1222, 4);
		expect(c?.averageError).toBeCloseTo(exact, 2);
		expect(c?.largest).toBeCloseTo(Math.SQRT2, 2);
		expect(c?.smallest).toBeGreaterThanOrEqual(1);
	});

	it("is not skewed by lingering in one direction", () => {
		const shape = (a: number) => (a < Math.PI ? 1 : 0.8);
		const rim = trace(shape);
		for (let i = 0; i < 500; i++) addToRim(rim, { x: 0, y: 1 });
		expect(measureCircularity(rim)?.averageError).toBeCloseTo(0.1, 2);
	});

	it("ignores the stick near its centre and tracks coverage", () => {
		const rim = emptyRim();
		expect(addToRim(rim, { x: 0.2, y: 0.1 })).toBe(false);
		expect(rimCoverage(rim)).toBe(0);
		expect(measureCircularity(rim)).toBeNull();
		expect(rimCoverage(trace(() => 1))).toBe(1);
		const half = emptyRim();
		for (let i = 0; i < RIM_SECTORS / 2; i++) {
			const a = ((i + 0.5) / RIM_SECTORS) * 2 * Math.PI;
			addToRim(half, { x: Math.cos(a), y: Math.sin(a) });
		}
		expect(rimCoverage(half)).toBe(0.5);
	});

	it("keeps the outermost sample in each direction", () => {
		const rim = emptyRim();
		addToRim(rim, { x: 0.9, y: 0.01 });
		expect(addToRim(rim, { x: 0.8, y: 0.01 })).toBe(false);
		expect(addToRim(rim, { x: 0.95, y: 0.01 })).toBe(true);
	});
});

describe("update rate", () => {
	it("reads 125 Hz from 8 ms steps, ignoring repeats and pauses", () => {
		const stamps: number[] = [];
		for (let i = 0; i < 100; i++) stamps.push(i * 8, i * 8);
		stamps.push(5000);
		const r = measureUpdateRate(stamps);
		expect(r?.hz).toBe(125);
		expect(r?.medianGapMs).toBe(8);
	});

	it("refuses to guess from a handful of changes", () => {
		expect(measureUpdateRate([0, 4, 8, 12])).toBeNull();
		expect(measureUpdateRate([])).toBeNull();
	});
});

describe("controller identity", () => {
	it("reads Chrome, Firefox and XInput ids", () => {
		expect(parseGamepadId("Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)")).toEqual({ name: "DualSense (PS5)", vendor: "054c", product: "0ce6" });
		expect(parseGamepadId("54c-9cc-Wireless Controller")).toEqual({ name: "DualShock 4 (PS4)", vendor: "054c", product: "09cc" });
		expect(parseGamepadId("Xbox 360 Controller (XInput STANDARD GAMEPAD)")).toEqual({ name: "Xbox 360 Controller", vendor: null, product: null });
		expect(parseGamepadId("USB Gamepad (Vendor: 0079 Product: 0011)")).toEqual({ name: "USB Gamepad", vendor: "0079", product: "0011" });
		expect(parseGamepadId("").name).toBe("Unnamed controller");
	});

	it("labels the same position the way each maker prints it", () => {
		expect(buttonName(0, controllerFamily("Xbox 360 Controller (XInput STANDARD GAMEPAD)"), true)).toBe("A");
		expect(buttonName(0, controllerFamily("054c-0ce6-DualSense"), true)).toBe("Cross");
		expect(buttonName(0, controllerFamily("Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)"), true)).toBe("B");
		expect(buttonName(0, "xbox", false)).toBe("Button 0");
		expect(buttonName(17, "playstation", true)).toBe("Touchpad press");
		expect(buttonName(17, "generic", true)).toBe("Button 17");
	});

	it("pairs axes into sticks", () => {
		expect(stickPairs(4, true).map((p) => p.label)).toEqual(["Left stick", "Right stick"]);
		expect(stickPairs(2, false).map((p) => p.label)).toEqual(["Axes 0 and 1"]);
		expect(stickPairs(0, false)).toEqual([]);
	});
});

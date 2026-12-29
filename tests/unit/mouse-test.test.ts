import { describe, expect, it } from "bun:test";
import {
	HOLD_TARGET_MS,
	addPress,
	addWheelStep,
	buttonName,
	holdDown,
	holdTick,
	holdUp,
	holdVerdict,
	isTooFast,
	movementEventRate,
	newHold,
	newWheelState,
	parseThreshold,
	summarisePresses,
	type ButtonPress,
} from "@/lib/device/mouse-faults";

const press = (events: [number, number][]) =>
	events.reduce<ButtonPress[]>((list, [button, t]) => addPress(list, button, t), []);

describe("double-click faults", () => {
	it("measures the gap to the previous press of the same button", () => {
		const list = press([[0, 1000], [2, 1010], [0, 1032], [2, 1500]]);
		expect(list.map((p) => p.gapMs)).toEqual([null, null, 32, 490]);
		expect(list.map((p) => p.id)).toEqual([1, 2, 3, 4]);
	});

	it("flags gaps under the threshold, not equal to it", () => {
		expect(isTooFast(79.9, 80)).toBe(true);
		expect(isTooFast(80, 80)).toBe(false);
		expect(isTooFast(null, 80)).toBe(false);
	});

	it("does not mistake left then right for a double click", () => {
		expect(summarisePresses(press([[0, 0], [2, 20]]), 80).every((s) => s.tooFast === 0)).toBe(true);
	});

	it("re-scores the same presses when the threshold changes", () => {
		const list = press([[0, 0], [0, 45], [0, 1000], [0, 1120]]);
		expect(summarisePresses(list, 80)[0]).toEqual({ button: 0, presses: 4, tooFast: 1, shortestGapMs: 45 });
		expect(summarisePresses(list, 40)[0].tooFast).toBe(0);
		expect(summarisePresses(list, 130)[0].tooFast).toBe(2);
	});

	it("validates the threshold", () => {
		expect(parseThreshold("80")).toEqual({ value: 80, error: null });
		for (const bad of ["", "abc", "9", "301", "-5"]) expect(parseThreshold(bad).error).not.toBeNull();
	});

	it("names buttons by their DOM number", () => {
		expect([0, 1, 2, 3, 4, 5].map(buttonName)).toEqual(["Left", "Middle", "Right", "Back", "Forward", "Button 6"]);
	});
});

describe("wheel", () => {
	it("counts directions and keeps the last delta and unit", () => {
		let s = newWheelState();
		s = addWheelStep(s, { deltaX: 0, deltaY: -120, deltaMode: 0, t: 0 });
		s = addWheelStep(s, { deltaX: 0, deltaY: 3, deltaMode: 1, t: 500 });
		s = addWheelStep(s, { deltaX: 40, deltaY: 0, deltaMode: 0, t: 900 });
		s = addWheelStep(s, { deltaX: 0, deltaY: 0, deltaMode: 0, t: 950 });
		expect(s.counts).toEqual({ up: 1, down: 1, left: 0, right: 1 });
		expect(s.last).toEqual({ direction: "right", delta: 40, unit: "px", t: 900 });
		expect(s.flips).toBe(0);
	});

	it("counts a jump the wrong way inside a fast scroll", () => {
		const steps: [number, number][] = [[100, 0], [100, 40], [-100, 80], [100, 120], [-100, 800]];
		const s = steps.reduce((st, [deltaY, t]) => addWheelStep(st, { deltaX: 0, deltaY, deltaMode: 0, t }), newWheelState());
		expect(s.flips).toBe(2); // out at 80 ms and back at 120 ms; the slow change at 800 ms is a real reversal
	});
});

describe("movement event rate", () => {
	const steady = (gap: number, count: number, from = 0) => Array.from({ length: count }, (_, i) => from + i * gap);

	it("reads 1000, 125 and 60 events per second from even spacing", () => {
		expect(movementEventRate(steady(1, 1200))).toBeCloseTo(1000, 6);
		expect(movementEventRate(steady(8, 200))).toBeCloseTo(125, 6);
		expect(movementEventRate(steady(1000 / 60, 50))).toBeCloseTo(60, 6);
	});

	it("ignores movement before a pause", () => {
		expect(movementEventRate([...steady(8, 100), ...steady(2, 200, 2000)])).toBeCloseTo(500, 6);
	});

	it("returns null when there is too little movement", () => {
		expect(movementEventRate([])).toBeNull();
		expect(movementEventRate(steady(1, 100))).toBeNull(); // only 99 ms
		expect(movementEventRate(steady(40, 8))).toBeNull(); // only 8 events
	});
});

describe("drag-hold check", () => {
	it("passes a button held for the full time", () => {
		const s = holdTick(holdDown(newHold(), 0, 100), 100 + HOLD_TARGET_MS);
		expect(holdVerdict(s)).toBe("held");
	});

	it("records a dropout when the button comes straight back", () => {
		let s = holdDown(newHold(), 0, 0);
		s = holdUp(s, 0, 3200);
		s = holdTick(s, 3210);
		expect(s.phase).toBe("holding");
		s = holdDown(s, 0, 3224);
		s = holdTick(s, HOLD_TARGET_MS);
		expect(s.drops).toEqual([{ atMs: 3200, gapMs: 24 }]);
		expect(holdVerdict(s)).toBe("dropped");
	});

	it("reports an early release with the time held", () => {
		let s = holdUp(holdDown(newHold(), 0, 0), 0, 2500);
		s = holdTick(s, 2700);
		expect(s.heldMs).toBe(2500);
		expect(holdVerdict(s)).toBe("early");
	});

	it("ignores other buttons during a hold", () => {
		let s = holdDown(newHold(), 0, 0);
		s = holdUp(holdDown(s, 2, 500), 2, 600);
		expect(s.releasedAt).toBeNull();
		expect(s.button).toBe(0);
	});
});

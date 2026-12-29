import { describe, expect, it } from "bun:test";
import { analyzeFrames, framesPerStep, matchRate, median, rateConfidence } from "@/lib/device/refresh-stats";

/** Frame timestamps for a screen at `hz`; `skip` lists refreshes with no frame; `clock` is the browser's rounding in ms. */
function frames(hz: number, seconds: number, { skip = new Set<number>(), clock = 0.1, start = 1000 } = {}): number[] {
	const out: number[] = [];
	for (let i = 0; i <= hz * seconds; i++) {
		if (!skip.has(i)) out.push(Math.floor((start + (i * 1000) / hz) / clock) * clock);
	}
	return out;
}

const analyze = (timestamps: number[], options?: Parameters<typeof analyzeFrames>[1]) => {
	const result = analyzeFrames(timestamps, options);
	if (!result) throw new Error("no analysis");
	return result;
};

describe("refresh rate from frame timestamps", () => {
	it("tells 59.94 Hz from 60 Hz", () => {
		// 60000 / 1001 = 59.94 Hz, the NTSC-derived rate many TVs and laptops use.
		const ntsc = analyze(frames(60000 / 1001, 5));
		expect(ntsc.hz.toFixed(1)).toBe("59.9");
		expect(ntsc.dropped).toBe(0);
		expect(matchRate(ntsc.hz)).toMatchObject({ rate: 60, matches: true, halfOf: null });
		expect(rateConfidence(ntsc)).toBe("high");
		expect(analyze(frames(60, 5)).hz.toFixed(1)).toBe("60.0");
	});

	it("counts dropped frames at 144 Hz without lowering the rate", () => {
		// After the 500 ms warm-up: three single drops and one run of three in a row.
		const skip = new Set([200, 300, 450, 600, 601, 602]);
		const r = analyze(frames(144, 5, { skip }));
		expect(r.hz.toFixed(1)).toBe("144.0");
		expect(r.dropped).toBe(6);
		expect(matchRate(r.hz).rate).toBe(144);
		expect(r.steadyShare).toBeGreaterThan(0.99);
	});

	it("stays accurate when the browser rounds timestamps to 1 ms", () => {
		// The raw median would give 1000 / 7 = 142.9 Hz and 1000 / 3 = 333.3 Hz.
		const r144 = analyze(frames(144, 5, { clock: 1 }));
		expect(r144.medianMs).toBe(7);
		expect(Math.abs(r144.hz - 144)).toBeLessThan(0.1);
		const r360 = analyze(frames(360, 5, { clock: 1 }));
		expect(r360.medianMs).toBe(3);
		expect(Math.abs(r360.hz - 360)).toBeLessThan(0.3);
		expect(r360.dropped).toBe(0);
	});

	it("reports a page throttled to 30 Hz as 30 Hz, half of 60, with no drops", () => {
		const r = analyze(frames(30, 5));
		expect(r.hz.toFixed(1)).toBe("30.0");
		expect(r.dropped).toBe(0);
		expect(matchRate(r.hz)).toMatchObject({ matches: false, halfOf: 60 });
	});

	it("leaves out time in a background tab", () => {
		const before = frames(120, 3);
		const after = frames(120, 3, { start: 1000 + 3000 + 20000 });
		const r = analyze([...before, ...after]);
		expect(r.hz.toFixed(1)).toBe("120.0");
		expect(r.gaps).toBe(1);
		expect(r.dropped).toBe(0);
		// Two 3 s stretches, each losing its 0.5 s warm-up.
		expect(Math.abs(r.cleanMs - 5000)).toBeLessThan(20);
	});

	it("ignores slow frames during warm-up", () => {
		const loading = [0, 90, 200, 230, 400];
		const r = analyze([...loading, ...frames(60, 4, { start: 520 })]);
		expect(r.hz.toFixed(1)).toBe("60.0");
		expect(r.dropped).toBe(0);
	});

	it("does not invent a dropped frame when one late frame is followed by an early one", () => {
		const t = frames(60, 4);
		t[120] += 9;
		const r = analyze(t);
		expect(r.dropped).toBe(0);
		expect(r.hz.toFixed(1)).toBe("60.0");
	});

	it("gives low confidence to an irregular rate and none to too few frames", () => {
		const t = [0];
		for (let i = 0; i < 400; i++) t.push(t[i] + [9, 14, 21, 12, 17][i % 5]);
		expect(rateConfidence(analyze(t))).toBe("low");
		expect(analyzeFrames([])).toBeNull();
		expect(analyzeFrames([0, 16.7, 33.3])).toBeNull();
	});
});

describe("nearest common rate", () => {
	it("matches real-world readings", () => {
		expect(matchRate(74.97).rate).toBe(75);
		expect(matchRate(119.88)).toMatchObject({ rate: 120, matches: true });
		expect(matchRate(164.8)).toMatchObject({ rate: 165, matches: true });
		expect(matchRate(239.76)).toMatchObject({ rate: 240, matches: true });
	});
	it("does not force a rate that is not on the list", () => {
		expect(matchRate(110)).toMatchObject({ matches: false, halfOf: null });
		expect(matchRate(72)).toMatchObject({ rate: 75, matches: false, halfOf: 144 });
	});
});

describe("comparison lanes", () => {
	it("steps on whole frames when the screen rate is a multiple", () => {
		expect(framesPerStep(60, 30)).toBe(2);
		expect(framesPerStep(59.94, 60)).toBe(1);
		expect(framesPerStep(119.9, 60)).toBe(2);
		expect(framesPerStep(240, 30)).toBe(8);
		expect(framesPerStep(30, 60)).toBe(1);
	});
	it("follows the clock when it is not", () => {
		expect(framesPerStep(144, 60)).toBeNull();
		expect(framesPerStep(75, 60)).toBeNull();
	});
});

describe("median", () => {
	it("handles odd and even counts", () => {
		expect(median([3, 1, 2])).toBe(2);
		expect(median([4, 1, 3, 2])).toBe(2.5);
	});
});

import { describe, expect, it } from "bun:test";
import { LevelWindow, formatDbfs, measureBlock, meterFraction, micVerdict, silentChannel, toDbfs } from "@/lib/device/mic-levels";
import { detectPlatform, explainMicError, preflightProblem } from "@/lib/device/mic-errors";
import { appliedState, buildMicConstraints, pickRecordingType, processingSummary } from "@/lib/device/mic-constraints";

const sine = (amplitude: number, hz = 1000, rate = 48000, length = 4800) =>
	Float32Array.from({ length }, (_, i) => amplitude * Math.sin((2 * Math.PI * hz * i) / rate));

describe("mic levels", () => {
	it("reads a full-scale sine as 0 dBFS peak and -3.01 dBFS RMS (1/sqrt 2)", () => {
		const level = measureBlock(sine(1));
		expect(toDbfs(level.peak)).toBeCloseTo(0, 2);
		expect(toDbfs(level.rms)).toBeCloseTo(-3.0103, 2);
	});

	it("reads a square wave at half scale as -6.02 dBFS for both peak and RMS", () => {
		const level = measureBlock([0.5, -0.5, 0.5, -0.5]);
		expect(toDbfs(level.peak)).toBeCloseTo(-6.0206, 3);
		expect(toDbfs(level.rms)).toBeCloseTo(-6.0206, 3);
	});

	it("uses 20 dB per factor of ten and handles digital silence", () => {
		expect(toDbfs(0.1)).toBeCloseTo(-20, 6);
		expect(toDbfs(0.001)).toBeCloseTo(-60, 6);
		expect(toDbfs(0)).toBe(Number.NEGATIVE_INFINITY);
		expect(measureBlock([])).toEqual({ peak: 0, rms: 0, clipped: false });
		expect(formatDbfs(toDbfs(0))).toBe("no signal");
		expect(formatDbfs(-12.34)).toBe("−12.3 dBFS");
		expect(formatDbfs(-0.01)).toBe("0.0 dBFS");
	});

	it("needs a run of full-scale samples before it calls clipping", () => {
		expect(measureBlock([0, 1, 0, 1, 1, 0]).clipped).toBe(false);
		expect(measureBlock([0, 1, 1, 1, 0]).clipped).toBe(true);
		expect(measureBlock([0, -1, -1, -1, 0]).clipped).toBe(true);
		expect(measureBlock(sine(0.9)).clipped).toBe(false);
		// A sine driven 6 dB too hot and cut off at full scale.
		expect(measureBlock(sine(2).map((v) => Math.max(-1, Math.min(1, v)))).clipped).toBe(true);
	});

	it("places levels on a -60 to 0 meter", () => {
		expect(meterFraction(-60)).toBe(0);
		expect(meterFraction(-30)).toBe(0.5);
		expect(meterFraction(0)).toBe(1);
		expect(meterFraction(-90)).toBe(0);
		expect(meterFraction(Number.NEGATIVE_INFINITY)).toBe(0);
	});
});

describe("mic verdict", () => {
	const at = (db: number, clipped = false) => micVerdict({ peak: 10 ** (db / 20), clipped }).id;

	it("maps measured peaks to the four verdicts", () => {
		expect(at(-12)).toBe("hearing");
		expect(at(-29.9)).toBe("hearing");
		expect(at(-30.1)).toBe("quiet");
		expect(at(-59.9)).toBe("quiet");
		expect(at(-60.1)).toBe("silent");
		expect(at(0, true)).toBe("clipping");
	});

	it("separates an all-zero signal from a very low one", () => {
		expect(micVerdict({ peak: 0, clipped: false }).title).toBe("No signal at all");
		expect(micVerdict({ peak: 0.0005, clipped: false }).title).toBe("Silent");
	});

	it("spots a stereo input with one dead side", () => {
		expect(silentChannel([-20, Number.NEGATIVE_INFINITY])).toBe(1);
		expect(silentChannel([-75, -12])).toBe(0);
		expect(silentChannel([-20, -24])).toBeNull();
		expect(silentChannel([-70, -70])).toBeNull();
		expect(silentChannel([-20])).toBeNull();
	});

	it("keeps a word in memory for three seconds, then lets go", () => {
		const window = new LevelWindow(3000);
		window.push(0, { peak: 0.5, clipped: true });
		window.push(2900, { peak: 0.001, clipped: false });
		expect(window.summary()).toEqual({ peak: 0.5, clipped: true, spanMs: 2900 });
		window.push(3100, { peak: 0.002, clipped: false });
		expect(window.summary()).toEqual({ peak: 0.002, clipped: false, spanMs: 200 });
		window.clear();
		expect(window.summary()).toEqual({ peak: 0, clipped: false, spanMs: 0 });
	});
});

describe("mic errors", () => {
	const ok = { secure: true, supported: true };

	it("gives each getUserMedia error its own cause", () => {
		expect(explainMicError("NotAllowedError", ok).id).toBe("blocked");
		expect(explainMicError("NotFoundError", ok).id).toBe("not-found");
		expect(explainMicError("NotReadableError", ok).id).toBe("busy");
		expect(explainMicError("OverconstrainedError", ok).id).toBe("unavailable");
		expect(explainMicError("AbortError", ok).id).toBe("interrupted");
		expect(explainMicError("SomethingNew", { ...ok, message: "odd" }).cause).toContain("SomethingNew: odd");
	});

	it("tells a refused prompt from a closed prompt and a system block", () => {
		expect(explainMicError("NotAllowedError", { ...ok, message: "Permission denied" }).id).toBe("blocked");
		expect(explainMicError("NotAllowedError", { ...ok, message: "Permission dismissed" }).id).toBe("dismissed");
		const system = explainMicError("NotAllowedError", { ...ok, message: "Permission denied by system", platform: "mac" });
		expect(system.id).toBe("system-blocked");
		expect(system.steps[0]).toContain("System Settings, Privacy & Security, Microphone");
	});

	it("puts an insecure page ahead of whatever error came back", () => {
		expect(explainMicError("TypeError", { secure: false, supported: false }).id).toBe("insecure");
		expect(preflightProblem({ secure: true, supported: false })?.id).toBe("unsupported");
		expect(preflightProblem(ok)).toBeNull();
	});

	it("mentions the embedding page only inside a frame", () => {
		expect(explainMicError("NotAllowedError", { ...ok, framed: true }).steps[0]).toContain("own tab");
		expect(explainMicError("NotAllowedError", ok).steps.join(" ")).not.toContain("own tab");
	});

	it("always gives at least one step", () => {
		for (const name of ["NotAllowedError", "NotFoundError", "NotReadableError", "OverconstrainedError", "AbortError", "SecurityError", ""]) {
			expect(explainMicError(name, ok).steps.length).toBeGreaterThan(0);
		}
	});

	it("recognises the platform for the settings path", () => {
		expect(detectPlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("windows");
		expect(detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toBe("mac");
		expect(detectPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe("ios");
		expect(detectPlatform("Mozilla/5.0 (Linux; Android 15; Pixel 9)")).toBe("android");
		expect(detectPlatform("Mozilla/5.0 (X11; Linux x86_64)")).toBe("other");
	});
});

describe("mic constraints", () => {
	const off = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };

	it("asks for stereo only when no voice processing is wanted", () => {
		expect(buildMicConstraints(off).audio).toEqual({ ...off, channelCount: { ideal: 2 } });
		expect(buildMicConstraints({ ...off, noiseSuppression: true }).audio).toEqual({ ...off, noiseSuppression: true });
	});

	it("pins the chosen device", () => {
		expect(buildMicConstraints({ ...off, echoCancellation: true }, "abc").audio).toMatchObject({ deviceId: { exact: "abc" } });
	});

	it("reports what was applied, not what was asked", () => {
		expect(appliedState({ noiseSuppression: false }, "noiseSuppression")).toBe("off");
		expect(appliedState({}, "noiseSuppression")).toBe("unreported");
		expect(appliedState(null, "noiseSuppression")).toBe("unreported");
		expect(appliedState({ echoCancellation: "all" } as unknown as MediaTrackSettings, "echoCancellation")).toBe("on");
		expect(processingSummary(off)).toBe("all processing off");
		expect(processingSummary({ ...off, echoCancellation: true, autoGainControl: true })).toBe("echo cancellation, auto gain on");
		expect(processingSummary({})).toBe("processing not reported");
	});

	it("picks the first recording format the browser supports", () => {
		expect(pickRecordingType((t) => t.startsWith("audio/mp4"))).toBe("audio/mp4");
		expect(pickRecordingType(() => false)).toBeUndefined();
	});
});

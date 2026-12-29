"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Activity, CheckCircle2, Crosshair, Gamepad2, Gauge, RotateCcw, Target, TriangleAlert, Vibrate, XCircle } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, DS } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { FACE_MARKS, STANDARD_BUTTON_COUNT, buttonName, controllerFamily, parseGamepadId, stickPairs, type Family, type StickPair } from "@/lib/device/gamepad-info";
import {
	RIM_COVERAGE_NEEDED,
	RIM_SECTORS,
	TOUCHED_WOBBLE,
	XINPUT_DEAD_ZONE,
	addToRim,
	emptyRim,
	magnitude,
	measureCircularity,
	measureDrift,
	measureUpdateRate,
	rimCoverage,
	type DriftResult,
	type Point,
	type Rim,
	type UpdateRate,
} from "@/lib/device/gamepad-math";

interface PadState {
	index: number;
	id: string;
	standard: boolean;
	axes: number[];
	buttons: { pressed: boolean; value: number }[];
	/** Highest value each button has reached since connecting or the last reset. */
	peaks: number[];
	canVibrate: boolean;
	canVibrateTriggers: boolean;
}

type Support = "checking" | "ok" | "missing" | "insecure" | "blocked";

const DRIFT_MS = 5000;
const RATE_MS = 3000;
const NO_AXES: number[] = [0, 0, 0, 0];

const percent = (share: number, digits = 1) => `${(share * 100).toFixed(digits)}%`;
const signed = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(3)}`;

/** The live list, without empty slots. Throws when a permissions policy blocks the API. */
function connectedPads(): Gamepad[] {
	return Array.from(navigator.getGamepads()).filter((p): p is Gamepad => p !== null && p.connected);
}

function readPad(pad: Gamepad, before: number[]): PadState {
	const actuator = pad.vibrationActuator as (GamepadHapticActuator & { effects?: readonly string[] }) | null | undefined;
	return {
		index: pad.index,
		id: pad.id,
		standard: pad.mapping === "standard",
		axes: Array.from(pad.axes),
		buttons: pad.buttons.map((b) => ({ pressed: b.pressed, value: b.value })),
		peaks: pad.buttons.map((b, i) => Math.max(b.value, before[i] ?? 0)),
		canVibrate: typeof actuator?.playEffect === "function",
		canVibrateTriggers: Boolean(actuator?.effects?.includes("trigger-rumble")),
	};
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

const REST = "fill-(--color-background-muted) stroke-(--color-border-emphasized)";
const TESTED = "fill-(--color-background-muted) stroke-(--color-text-success)";
const HELD = "fill-(--color-accent) stroke-(--color-accent)";

function PadDrawing({ pad, counts, family }: { pad: PadState | null; counts: number[]; family: Family }) {
	const pressed = (i: number) => Boolean(pad?.buttons[i]?.pressed);
	const value = (i: number) => pad?.buttons[i]?.value ?? 0;
	const axes = pad?.axes ?? NO_AXES;
	const shape = (i: number) => `${pressed(i) ? HELD : counts[i] ? TESTED : REST} [stroke-width:3]`;
	const ink = (i: number) => (pressed(i) ? "fill-(--color-on-accent)" : "fill-(--color-text-primary)");
	const marks = FACE_MARKS[family];
	// PlayStation pads put the D-pad above the left stick; the others do the opposite.
	const upper = { x: 150, y: 160 };
	const lower = { x: 232, y: 250 };
	const stickL = family === "playstation" ? lower : upper;
	const dpad = family === "playstation" ? upper : lower;
	const stickR = { x: 408, y: 250 };
	const face = { x: 490, y: 160 };
	const faces: [number, number, number][] = [
		[0, 0, 36],
		[1, 36, 0],
		[2, -36, 0],
		[3, 0, -36],
	];

	const stick = (at: Point, i: number, x: number, y: number) => (
		<g>
			<circle cx={at.x} cy={at.y} r="40" className="fill-(--color-background-card) stroke-(--color-border-emphasized) [stroke-width:3]" />
			<circle cx={at.x + (axes[x] ?? 0) * 16} cy={at.y + (axes[y] ?? 0) * 16} r="24" className={shape(i)} />
		</g>
	);
	const trigger = (i: number, x: number) => (
		<g>
			<rect x={x} y="8" width="90" height="34" rx="10" className={`${counts[i] ? TESTED : REST} [stroke-width:3]`} />
			<rect x={x} y={42 - 34 * value(i)} width="90" height={34 * value(i)} rx="6" className="fill-(--color-accent)" />
			<text x={i === 6 ? x - 12 : x + 102} y="32" textAnchor={i === 6 ? "end" : "start"} fontSize="20" fontWeight="700" className="fill-(--color-text-primary)">
				{value(i).toFixed(2)}
			</text>
		</g>
	);

	return (
		<svg viewBox="0 0 640 380" className={`w-full h-auto ${pad ? "" : "opacity-60"}`} role="img" aria-label={pad ? "Drawing of the controller. Held buttons are filled in; the values are listed below." : "Outline of a controller, waiting for a connection"}>
			{trigger(6, 115)}
			{trigger(7, 435)}
			<rect x="105" y="50" width="110" height="22" rx="10" className={shape(4)} />
			<rect x="425" y="50" width="110" height="22" rx="10" className={shape(5)} />
			<path
				d="M170 82 H470 C545 82 575 130 590 205 C603 270 612 330 575 352 C535 374 500 330 470 306 C455 295 440 292 420 292 H220 C200 292 185 295 170 306 C140 330 105 374 65 352 C28 330 37 270 50 205 C65 130 95 82 170 82 Z"
				className="fill-(--color-background-card) stroke-(--color-border-emphasized) [stroke-width:3]"
			/>
			{stick(stickL, 10, 0, 1)}
			{stick(stickR, 11, 2, 3)}
			<rect x={dpad.x - 12} y={dpad.y - 40} width="24" height="28" rx="5" className={shape(12)} />
			<rect x={dpad.x - 12} y={dpad.y + 12} width="24" height="28" rx="5" className={shape(13)} />
			<rect x={dpad.x - 40} y={dpad.y - 12} width="28" height="24" rx="5" className={shape(14)} />
			<rect x={dpad.x + 12} y={dpad.y - 12} width="28" height="24" rx="5" className={shape(15)} />
			{faces.map(([i, dx, dy]) => (
				<g key={i}>
					<circle cx={face.x + dx} cy={face.y + dy} r="18" className={shape(i)} />
					<text x={face.x + dx} y={face.y + dy + 6} textAnchor="middle" fontSize="17" fontWeight="700" className={ink(i)}>
						{marks[i]}
					</text>
				</g>
			))}
			<rect x="256" y="150" width="34" height="18" rx="9" className={shape(8)} />
			<rect x="350" y="150" width="34" height="18" rx="9" className={shape(9)} />
			<circle cx="320" cy="122" r="16" className={shape(16)} />
		</svg>
	);
}

function StickView({ pair, axes, drift, rim }: { pair: StickPair; axes: number[]; drift?: DriftResult | null; rim?: Rim }) {
	const p = { x: axes[pair.x] ?? 0, y: axes[pair.y] ?? 0 };
	const zone = drift ? drift.deadZonePercent / 100 : 0;
	const outline = rim
		?.filter((r) => r !== null)
		.map((r) => `${(Math.cos(r.angle) * r.radius).toFixed(3)},${(Math.sin(r.angle) * r.radius).toFixed(3)}`)
		.join(" ");
	return (
		<div className="space-y-2 min-w-0">
			<p className="text-sm font-semibold">{pair.label}</p>
			<svg viewBox="-1.15 -1.15 2.3 2.3" className="w-full max-w-52 h-auto" role="img" aria-label={`${pair.label} position. The numbers are given below.`}>
				<circle r="1" className="fill-(--color-background-muted) stroke-(--color-border-emphasized) [stroke-width:0.015]" />
				<path d="M-1 0H1M0 -1V1" className="stroke-(--color-border-emphasized) [stroke-width:0.01]" />
				{zone > 0 && <circle r={zone} className="fill-none stroke-(--color-text-secondary) [stroke-width:0.015]" strokeDasharray="0.05 0.04" />}
				{outline && <polygon points={outline} className="fill-none stroke-(--color-text-success) [stroke-width:0.02]" strokeLinejoin="round" />}
				<line x1="0" y1="0" x2={p.x} y2={p.y} className="stroke-(--color-accent) [stroke-width:0.02]" />
				<circle cx={p.x} cy={p.y} r="0.07" className="fill-(--color-accent)" />
			</svg>
			<dl className="grid grid-cols-[auto_1fr] gap-x-3 text-xs tabular-nums">
				<dt className="text-(--color-text-secondary)">X</dt>
				<dd className="font-mono">{signed(p.x)}</dd>
				<dt className="text-(--color-text-secondary)">Y</dt>
				<dd className="font-mono">{signed(p.y)}</dd>
				<dt className="text-(--color-text-secondary)">Offset</dt>
				<dd className="font-mono">{percent(magnitude(p))}</dd>
			</dl>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Verdicts                                                            */
/* ------------------------------------------------------------------ */

function driftVerdict(result: DriftResult, pair: StickPair, standard: boolean): { state: "ok" | "warn" | "bad"; text: string } {
	if (!standard && magnitude(result.rest) > 0.5) {
		return { state: "warn", text: "These axes do not rest near the centre. They are probably triggers or a D-pad, not a stick." };
	}
	if (result.wobble > TOUCHED_WOBBLE) {
		return { state: "warn", text: `The stick moved by ${percent(result.wobble, 0)} during the check. Let go and run it again. If it happens untouched, the sensor is jumping.` };
	}
	if (result.deadZonePercent === 0) {
		return { state: "ok", text: "Rests at exactly zero. Either the stick centres perfectly or the controller hides small offsets itself." };
	}
	const reference = pair.x === 2 ? XINPUT_DEAD_ZONE.right : XINPUT_DEAD_ZONE.left;
	if (result.maximum > reference) {
		return { state: "bad", text: `Drifts further than the ${percent(reference, 0)} dead zone Microsoft suggests for this stick. Games that use that value will move on their own.` };
	}
	if (result.deadZonePercent > 10) {
		return { state: "warn", text: `Drift is hidden by a dead zone of ${result.deadZonePercent}% or more. Games with a smaller one will show it.` };
	}
	return { state: "ok", text: `A small offset. A dead zone of ${result.deadZonePercent}% or more hides it.` };
}

function VerdictIcon({ state }: { state: "ok" | "warn" | "bad" }) {
	if (state === "ok") return <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-(--color-text-success)" aria-hidden="true" />;
	if (state === "warn") return <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5 text-(--color-text-warning)" aria-hidden="true" />;
	return <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-(--color-text-error)" aria-hidden="true" />;
}

const SUPPORT_TEXT: Record<Exclude<Support, "ok" | "checking">, string> = {
	missing: "This browser cannot read controllers. Open the page in a current version of Chrome, Edge, Firefox or Safari.",
	insecure: "This page was not loaded securely, so the browser hides controllers from it. Change http:// to https:// in the address bar.",
	blocked: "The browser is blocking controller access here. If the page is embedded in another site, open it in its own tab.",
};

/* ------------------------------------------------------------------ */
/* Tool                                                                */
/* ------------------------------------------------------------------ */

interface DriftRun {
	index: number;
	startedAt: number;
	pairs: StickPair[];
	samples: Point[][];
}

export default function GamepadTester() {
	const [support, setSupport] = useState<Support>("checking");
	const [pads, setPads] = useState<PadState[]>([]);
	const [chosen, setChosen] = useState<number | null>(null);
	const [counts, setCounts] = useState<Record<number, number[]>>({});
	const [lastInput, setLastInput] = useState("");
	const [driftLeft, setDriftLeft] = useState<number | null>(null);
	const [drift, setDrift] = useState<{ index: number; results: (DriftResult | null)[] } | null>(null);
	const [rims, setRims] = useState<{ index: number; rims: Rim[] } | null>(null);
	const [tracing, setTracing] = useState(false);
	const [strength, setStrength] = useState(100);
	const [vibration, setVibration] = useState("");
	const [timing, setTiming] = useState(false);
	const [rate, setRate] = useState<{ index: number; result: UpdateRate | null } | null>(null);

	const peaksRef = useRef<Map<number, number[]>>(new Map());
	const heldRef = useRef<Map<number, boolean[]>>(new Map());
	const countsRef = useRef<Record<number, number[]>>({});
	const driftRef = useRef<DriftRun | null>(null);
	const rimRef = useRef<{ index: number; pairs: StickPair[]; rims: Rim[] } | null>(null);
	const timingRef = useRef<{ stop: () => void } | null>(null);

	useEffect(() => {
		if (typeof navigator.getGamepads !== "function") {
			setSupport(window.isSecureContext ? "missing" : "insecure");
			return;
		}
		let frame = 0;
		let lastKey = "";
		let secondsShown = -1;

		const tick = () => {
			let live: Gamepad[];
			try {
				live = connectedPads();
			} catch {
				setSupport("blocked");
				return;
			}
			const states = live.map((p) => readPad(p, peaksRef.current.get(p.index) ?? []));
			for (const pad of states) peaksRef.current.set(pad.index, pad.peaks);

			// Count presses on the way down.
			let counted = false;
			for (const pad of states) {
				const before = heldRef.current.get(pad.index);
				const family = controllerFamily(pad.id);
				pad.buttons.forEach((b, i) => {
					if (b.pressed && !before?.[i]) {
						const row = [...(countsRef.current[pad.index] ?? [])];
						row[i] = (row[i] ?? 0) + 1;
						countsRef.current = { ...countsRef.current, [pad.index]: row };
						counted = true;
						setLastInput(`${buttonName(i, family, pad.standard)}${states.length > 1 ? ` on controller ${pad.index + 1}` : ""}`);
					}
				});
				heldRef.current.set(
					pad.index,
					pad.buttons.map((b) => b.pressed),
				);
			}
			if (counted) setCounts(countsRef.current);

			// Forget pads that were unplugged, so a new one starts from zero.
			for (const index of Array.from(heldRef.current.keys())) {
				if (states.some((s) => s.index === index)) continue;
				heldRef.current.delete(index);
				peaksRef.current.delete(index);
				const { [index]: _gone, ...rest } = countsRef.current;
				countsRef.current = rest;
				setCounts(rest);
			}

			const run = driftRef.current;
			if (run) {
				const pad = states.find((s) => s.index === run.index);
				const elapsed = performance.now() - run.startedAt;
				if (!pad) {
					driftRef.current = null;
					setDriftLeft(null);
				} else {
					run.pairs.forEach((pair, i) => run.samples[i].push({ x: pad.axes[pair.x], y: pad.axes[pair.y] }));
					if (elapsed >= DRIFT_MS) {
						driftRef.current = null;
						secondsShown = -1;
						setDriftLeft(null);
						setDrift({ index: run.index, results: run.samples.map(measureDrift) });
					} else {
						const left = Math.ceil((DRIFT_MS - elapsed) / 1000);
						if (left !== secondsShown) {
							secondsShown = left;
							setDriftLeft(left);
						}
					}
				}
			}

			const trace = rimRef.current;
			if (trace) {
				const pad = states.find((s) => s.index === trace.index);
				if (!pad) {
					rimRef.current = null;
					setTracing(false);
				} else {
					let changed = false;
					trace.pairs.forEach((pair, i) => {
						if (addToRim(trace.rims[i], { x: pad.axes[pair.x], y: pad.axes[pair.y] })) changed = true;
					});
					if (changed) setRims({ index: trace.index, rims: trace.rims.map((r) => [...r]) });
				}
			}

			const key = JSON.stringify(states);
			if (key !== lastKey) {
				lastKey = key;
				setPads(states);
			}
			frame = requestAnimationFrame(tick);
		};

		setSupport("ok");
		frame = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(frame);
			timingRef.current?.stop();
		};
	}, []);

	const pad = pads.find((p) => p.index === chosen) ?? pads[0] ?? null;
	const family = pad ? controllerFamily(pad.id) : "generic";
	const pairs = stickPairs(pad?.axes.length ?? 4, pad?.standard ?? true);
	const padCounts = pad ? (counts[pad.index] ?? []) : [];
	const padDrift = pad && drift?.index === pad.index ? drift.results : null;
	const padRims = pad && rims?.index === pad.index ? rims.rims : null;
	const padRate = pad && rate?.index === pad.index ? rate : null;
	const pressedOnce = pad ? pad.buttons.filter((_, i) => padCounts[i]).length : 0;

	const startDrift = useCallback(() => {
		if (!pad) return;
		rimRef.current = null;
		setTracing(false);
		setDrift(null);
		driftRef.current = { index: pad.index, startedAt: performance.now(), pairs, samples: pairs.map(() => []) };
		setDriftLeft(Math.ceil(DRIFT_MS / 1000));
	}, [pad, pairs]);

	const toggleTrace = useCallback(() => {
		if (!pad) return;
		if (rimRef.current) {
			rimRef.current = null;
			setTracing(false);
			return;
		}
		const fresh = pairs.map(() => emptyRim());
		rimRef.current = { index: pad.index, pairs, rims: fresh };
		setRims({ index: pad.index, rims: fresh });
		setTracing(true);
	}, [pad, pairs]);

	const resetCounts = useCallback(() => {
		if (!pad) return;
		countsRef.current = { ...countsRef.current, [pad.index]: [] };
		setCounts(countsRef.current);
		peaksRef.current.delete(pad.index);
		setLastInput("");
	}, [pad]);

	const vibrate = useCallback(
		async (motor: "strong" | "weak" | "both" | "triggers") => {
			const actuator = pad ? connectedPads().find((p) => p.index === pad.index)?.vibrationActuator : null;
			if (!actuator) return;
			const level = strength / 100;
			const names = { strong: "Left motor", weak: "Right motor", both: "Both motors", triggers: "Trigger motors" };
			setVibration(`${names[motor]} running at ${strength}% for one second.`);
			try {
				const result = await actuator.playEffect(motor === "triggers" ? "trigger-rumble" : "dual-rumble", {
					startDelay: 0,
					duration: 1000,
					strongMagnitude: motor === "strong" || motor === "both" ? level : 0,
					weakMagnitude: motor === "weak" || motor === "both" ? level : 0,
					...(motor === "triggers" ? { leftTrigger: level, rightTrigger: level } : {}),
				});
				if (result === "complete") setVibration(`${names[motor]} finished. If you felt nothing, that motor may be dead or switched off in the controller's settings.`);
			} catch (error) {
				setVibration(`The browser could not run this vibration: ${(error as Error).message || "no reason given"}.`);
			}
		},
		[pad, strength],
	);

	const measureRate = useCallback(() => {
		if (!pad || timingRef.current) return;
		const index = pad.index;
		const stamps: number[] = [];
		const channel = new MessageChannel();
		const end = performance.now() + RATE_MS;
		let stopped = false;
		const stop = () => {
			stopped = true;
			channel.port1.close();
			timingRef.current = null;
		};
		channel.port1.onmessage = () => {
			if (stopped) return;
			const stamp = navigator.getGamepads()[index]?.timestamp;
			if (stamp !== undefined && stamp !== stamps[stamps.length - 1]) stamps.push(stamp);
			if (performance.now() >= end) {
				stop();
				setTiming(false);
				setRate({ index, result: measureUpdateRate(stamps) });
				return;
			}
			channel.port2.postMessage(0);
		};
		timingRef.current = { stop };
		setRate(null);
		setTiming(true);
		channel.port2.postMessage(0);
	}, [pad]);

	const identity = pad ? parseGamepadId(pad.id) : null;

	return (
		<ToolShell>
			<ToolPanel>
				{support === "missing" || support === "insecure" || support === "blocked" ? (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{SUPPORT_TEXT[support]}
					</p>
				) : (
					<div className="flex items-start gap-3">
						<Gamepad2 className="h-6 w-6 shrink-0 mt-0.5 text-(--color-text-secondary)" aria-hidden="true" />
						<div className="min-w-0">
							<p role="status" className="text-base font-semibold break-words">
								{identity ? `${identity.name} connected` : "Press any button on your controller"}
							</p>
							<p className="text-xs text-(--color-text-secondary) break-words">
								{pad
									? `${pad.standard ? "Standard layout" : "Non-standard layout"}, ${pad.buttons.length} buttons, ${pad.axes.length} axes${identity?.vendor ? `, USB ID ${identity.vendor}:${identity.product}` : ""}`
									: "Connect it by USB or Bluetooth first. Browsers keep a controller hidden until you press something on it."}
							</p>
						</div>
					</div>
				)}

				{pads.length > 1 && pad && (
					<ToolModeTabs
						ariaLabel="Controller"
						tabs={pads.map((p) => ({ value: String(p.index), label: `Controller ${p.index + 1}${p.buttons.some((b) => b.pressed) ? " •" : ""}` }))}
						value={String(pad.index)}
						onChange={(v) => setChosen(Number(v))}
					/>
				)}

				{!pad || pad.standard ? (
					<div className="mx-auto w-full max-w-xl">
						<PadDrawing pad={pad} counts={padCounts} family={family} />
					</div>
				) : (
					<>
						<p className="text-sm">
							The browser does not know this controller&apos;s layout, so inputs are listed by number. Press each button and see which row changes.
						</p>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
							<table className="w-full text-sm self-start">
								<thead>
									<tr className="text-left text-(--color-text-secondary)">
										<th scope="col" className="py-2 pr-3 font-medium">Button</th>
										<th scope="col" className="py-2 pr-3 font-medium">Value</th>
										<th scope="col" className="py-2 font-medium">Presses</th>
									</tr>
								</thead>
								<tbody>
									{pad.buttons.map((b, i) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: the index is the button's identity
										<tr key={i} className={`border-t border-(--color-border) ${b.pressed ? "font-bold bg-(--color-background-muted)" : ""}`}>
											<th scope="row" className={`py-1.5 pr-3 text-left ${b.pressed ? "font-bold" : "font-normal"}`}>Button {i}</th>
											<td className="py-1.5 pr-3 font-mono tabular-nums">{b.value.toFixed(2)}{b.pressed ? " held" : ""}</td>
											<td className="py-1.5 font-mono tabular-nums">{padCounts[i] ?? 0}</td>
										</tr>
									))}
								</tbody>
							</table>
							<table className="w-full text-sm self-start">
								<thead>
									<tr className="text-left text-(--color-text-secondary)">
										<th scope="col" className="py-2 pr-3 font-medium">Axis</th>
										<th scope="col" className="py-2 font-medium">Value</th>
									</tr>
								</thead>
								<tbody>
									{pad.axes.map((v, i) => (
										// biome-ignore lint/suspicious/noArrayIndexKey: the index is the axis's identity
										<tr key={i} className="border-t border-(--color-border)">
											<th scope="row" className="py-1.5 pr-3 text-left font-normal">Axis {i}</th>
											<td className="py-1.5 font-mono tabular-nums">{signed(v)}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</>
				)}

				<div className="flex flex-wrap items-center justify-between gap-3">
					<p role="status" className="text-sm">
						{lastInput ? `Last pressed: ${lastInput}` : pad ? "Press every button once to check it registers." : "The drawing lights up as you press."}
					</p>
					{pad && (
						<div className="flex items-center gap-3">
							<span className="text-sm tabular-nums">
								{pressedOnce} of {pad.buttons.length} pressed
							</span>
							<Button type="button" variant="secondary" size="sm" onClick={resetCounts}>
								<RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset counts
							</Button>
						</div>
					)}
				</div>

				{(!pad || pad.standard) && (
					<ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
						{(pad?.buttons ?? Array.from({ length: STANDARD_BUTTON_COUNT }, () => ({ pressed: false, value: 0 }))).map((b, i) => (
							<li
								// biome-ignore lint/suspicious/noArrayIndexKey: the index is the button's identity
								key={i}
								className={`px-3 py-2 border ${DS.radius.lg} ${b.pressed ? "border-(--color-accent) bg-(--color-background-muted)" : "border-(--color-border)"}`}
							>
								<span className="flex items-center justify-between gap-2 text-xs">
									<span className={b.pressed ? "font-bold" : ""}>{buttonName(i, family, true)}</span>
									{padCounts[i] ? (
										<span className="inline-flex items-center gap-1 text-(--color-text-success) tabular-nums">
											<CheckCircle2 className="h-3 w-3" aria-hidden="true" />
											{padCounts[i]}×
										</span>
									) : null}
								</span>
								<span className="block font-mono text-sm tabular-nums">
									{b.value.toFixed(2)}
									{/* Triggers are the analog buttons; a worn one never reaches 1.00. */}
									{(i === 6 || i === 7) && pad ? <span className="text-xs text-(--color-text-secondary)"> peak {pad.peaks[i].toFixed(2)}</span> : null}
								</span>
							</li>
						))}
					</ul>
				)}
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle
					icon={<Crosshair className="h-4 w-4" aria-hidden="true" />}
					title="Sticks"
					subtitle="The drift check samples both sticks for five seconds while you leave them alone. The circularity check records how far they reach in every direction."
				/>
				<div className="grid grid-cols-2 gap-4 sm:gap-8">
					{pairs.map((pair, i) => (
						<StickView key={pair.label} pair={pair} axes={pad?.axes ?? NO_AXES} drift={padDrift?.[i]} rim={padRims?.[i]} />
					))}
				</div>
				{pad && pairs.length === 0 && <p className="text-sm">This controller reports no stick axes.</p>}
				<div className="flex flex-wrap items-center gap-2">
					<Button type="button" onClick={startDrift} disabled={!pad || pairs.length === 0 || driftLeft !== null}>
						<Target className="h-4 w-4" aria-hidden="true" /> {driftLeft !== null ? "Checking drift" : "Check drift"}
					</Button>
					<Button type="button" variant="secondary" onClick={toggleTrace} disabled={!pad || pairs.length === 0 || driftLeft !== null}>
						<Activity className="h-4 w-4" aria-hidden="true" /> {tracing ? "Finish circularity" : "Check circularity"}
					</Button>
					{!pad && <span className="text-sm text-(--color-text-secondary)">Connect a controller to run these.</span>}
				</div>
				<p role="status" className={`text-sm ${driftLeft !== null || tracing ? "" : "sr-only"}`}>
					{driftLeft !== null
						? `Hands off both sticks: ${driftLeft} ${driftLeft === 1 ? "second" : "seconds"} left.`
						: tracing
							? "Push each stick to its edge and roll it slowly around, two or three full turns."
							: padDrift
								? "Drift check finished."
								: ""}
				</p>

				{padDrift && (
					<div className="space-y-3">
						<div className="overflow-x-auto">
							<table className="w-full text-sm">
								<thead>
									<tr className="text-left text-(--color-text-secondary)">
										<th scope="col" className="py-2 pr-3 font-medium">Drift</th>
										<th scope="col" className="py-2 pr-3 font-medium">Average</th>
										<th scope="col" className="py-2 pr-3 font-medium">Maximum</th>
										<th scope="col" className="py-2 font-medium">Dead zone needed</th>
									</tr>
								</thead>
								<tbody>
									{pairs.map((pair, i) => {
										const r = padDrift[i];
										return (
											r && (
												<tr key={pair.label} className="border-t border-(--color-border)">
													<th scope="row" className="py-2 pr-3 text-left font-normal">{pair.label}</th>
													<td className="py-2 pr-3 font-mono tabular-nums">{percent(r.average)}</td>
													<td className="py-2 pr-3 font-mono tabular-nums">{percent(r.maximum)}</td>
													<td className="py-2 font-mono font-bold tabular-nums">{r.deadZonePercent}%</td>
												</tr>
											)
										);
									})}
								</tbody>
							</table>
						</div>
						<ul className="space-y-1.5">
							{pairs.map((pair, i) => {
								const r = padDrift[i];
								if (!r) return null;
								const v = driftVerdict(r, pair, pad?.standard ?? true);
								return (
									<li key={pair.label} className="flex gap-2 text-sm">
										<VerdictIcon state={v.state} />
										<span>
											<strong>{pair.label}:</strong> {v.text}
										</span>
									</li>
								);
							})}
						</ul>
						<p className="text-xs text-(--color-text-secondary)">
							Resting position: {pairs.map((pair, i) => padDrift[i] && `${pair.label.toLowerCase()} ${signed(padDrift[i].rest.x)}, ${signed(padDrift[i].rest.y)}`).filter(Boolean).join("; ")}. The dashed circle marks the dead zone needed.
						</p>
					</div>
				)}

				{padRims && (
					<div className="overflow-x-auto" aria-live={tracing ? "off" : "polite"}>
						<table className="w-full text-sm">
							<thead>
								<tr className="text-left text-(--color-text-secondary)">
									<th scope="col" className="py-2 pr-3 font-medium">Circularity</th>
									<th scope="col" className="py-2 pr-3 font-medium">Average error</th>
									<th scope="col" className="py-2 font-medium">Reach</th>
								</tr>
							</thead>
							<tbody>
								{pairs.map((pair, i) => {
									const rim = padRims[i];
									if (!rim) return null;
									const covered = rimCoverage(rim);
									const c = covered >= RIM_COVERAGE_NEEDED ? measureCircularity(rim) : null;
									return (
										<tr key={pair.label} className="border-t border-(--color-border)">
											<th scope="row" className="py-2 pr-3 text-left font-normal">{pair.label}</th>
											<td className="py-2 pr-3 font-mono tabular-nums">
												{c ? <strong>{percent(c.averageError)}</strong> : `${Math.round(covered * RIM_SECTORS)} of ${RIM_SECTORS} directions`}
											</td>
											<td className="py-2 font-mono tabular-nums">{c ? `${percent(c.smallest, 0)} to ${percent(c.largest, 0)}` : "–"}</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
			</ToolPanel>

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Vibrate className="h-4 w-4" aria-hidden="true" />} title="Vibration" subtitle="Runs one motor at a time for a second, so you can tell which one has failed." />
						{pad && !pad.canVibrate ? (
							<p className="text-sm">
								This browser does not offer vibration for this controller. Try Chrome or Edge on a computer, or Safari on a Mac. Firefox and iPhone browsers do not support it.
							</p>
						) : (
							<>
								<div className="space-y-2">
									<Label htmlFor="gamepad-strength">Strength: {strength}%</Label>
									<Slider id="gamepad-strength" aria-label="Vibration strength" min={10} max={100} step={10} value={[strength]} onValueChange={([v]) => setStrength(v)} />
								</div>
								<div className="flex flex-wrap gap-2">
									<Button type="button" variant="secondary" onClick={() => vibrate("strong")} disabled={!pad}>Left motor (strong)</Button>
									<Button type="button" variant="secondary" onClick={() => vibrate("weak")} disabled={!pad}>Right motor (weak)</Button>
									<Button type="button" variant="secondary" onClick={() => vibrate("both")} disabled={!pad}>Both motors</Button>
									{pad?.canVibrateTriggers && (
										<Button type="button" variant="secondary" onClick={() => vibrate("triggers")}>Trigger motors</Button>
									)}
								</div>
							</>
						)}
						<p role="status" className={`text-sm ${vibration && pad?.canVibrate ? "" : "sr-only"}`}>
							{pad?.canVibrate ? vibration : ""}
						</p>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<Gauge className="h-4 w-4" aria-hidden="true" />} title="Update rate" subtitle="Press the button, then keep a stick moving in circles for three seconds." />
						<Button type="button" variant="secondary" onClick={measureRate} disabled={!pad || timing}>
							{timing ? "Keep the stick moving" : "Measure update rate"}
						</Button>
						<div role="status" className="space-y-1">
							{padRate && (
								<p className="text-sm">
									{padRate.result ? (
										<>
											<strong className="text-lg tabular-nums">{Math.round(padRate.result.hz)}</strong> updates a second reached this page, one every {padRate.result.medianGapMs.toFixed(1)} ms.
										</>
									) : (
										"Too few changes to measure. Start again and keep the stick moving the whole time."
									)}
								</p>
							)}
						</div>
						<p className="text-xs text-(--color-text-secondary) leading-relaxed">
							This is what the browser passes on, not the controller&apos;s own polling rate. Chrome looks for new data every 4 ms, so it cannot show more than about 250.
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

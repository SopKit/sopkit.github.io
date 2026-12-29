"use client";

import * as React from "react";
import { Gauge, Pause, Play, RotateCcw } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolModeTabs, DS } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
	analyzeFrames,
	framesPerStep,
	matchRate,
	MATCH_TOLERANCE,
	MEASURE_MS,
	rateConfidence,
	type Confidence,
	type FrameAnalysis,
} from "@/lib/device/refresh-stats";

const TICK_MS = 250;
/** The live reading looks at this much of the recent past. */
const LIVE_MS = 1500;
/** Live readings in a row that must disagree with the result before it is measured again. */
const CHANGED_TICKS = 8;
const BAR_PX = 28;

const LANES = [
	{ id: "30", fps: 30 },
	{ id: "60", fps: 60 },
	{ id: "full", fps: Number.POSITIVE_INFINITY },
];

const CONFIDENCE_TEXT: Record<Confidence, string> = {
	high: "High: at least 95% of frames arrived evenly and the reading fits a known rate.",
	medium: "Medium: usable, but some frames were uneven or the reading is not a standard rate. Close busy tabs and measure again to check it.",
	low: "Low: frames arrived unevenly. Close busy tabs and apps, or plug the device in, then measure again.",
};

const PLATFORMS = [
	{ value: "windows", label: "Windows" },
	{ value: "macos", label: "macOS" },
	{ value: "android", label: "Android" },
	{ value: "ios", label: "iOS" },
];
const STEPS: Record<string, string[]> = {
	windows: [
		"Windows 11: open Settings > System > Display > Advanced display. If you have several monitors, pick one at the top. The current rate is shown there.",
		"Choose a higher value under “Choose a refresh rate”. If the list includes Dynamic, that option lets Windows lower the rate by itself.",
		"Windows 10: the same list is under Settings > System > Display > Advanced display settings.",
	],
	macos: [
		"Open the Apple menu > System Settings > Displays and select the display.",
		"Use the Refresh Rate pop-up menu. On MacBook Pro models with ProMotion, the ProMotion choice varies the rate up to 120 Hz.",
		"Not every display offers a choice of rates.",
	],
	android: [
		"Samsung Galaxy: Settings > Display > Motion smoothness. Standard is 60 Hz; High and Adaptive go up to 120 Hz on most models that have the setting.",
		"Google Pixel: Settings > Display & touch > Smooth Display.",
		"Samsung's power saving mode and the Pixel's Battery Saver both turn the higher rate off.",
	],
	ios: [
		"Models with ProMotion change their rate by themselves up to 120 Hz. Settings > Accessibility > Motion > Limit Frame Rate caps it at 60.",
		"Safari can still read about 60 on a 120 Hz screen: it has a feature flag called “Prefer Page Rendering Updates near 60fps”.",
		"Low Power Mode slows page animation to about 30 frames per second. Turn it off before you measure.",
	],
};

/** Changes when the window lands on another monitor, or when that monitor's mode changes. */
function screenSignature(): string {
	const s = window.screen as Screen & { availLeft?: number; availTop?: number };
	return [s.width, s.height, s.availLeft, s.availTop, s.colorDepth, window.devicePixelRatio].join("|");
}

interface Reading {
	id: number;
	hz: number;
	reason: string;
}

export default function RefreshRateTest() {
	const [run, setRun] = React.useState({ id: 0, reason: "Page opened" });
	const [progress, setProgress] = React.useState(0);
	const [result, setResult] = React.useState<FrameAnalysis | null>(null);
	const [live, setLive] = React.useState<{ hz: number; dropped: number } | null>(null);
	const [history, setHistory] = React.useState<Reading[]>([]);
	const [moving, setMoving] = React.useState(false);
	const [platform, setPlatform] = React.useState("windows");

	const syncRef = React.useRef<HTMLSpanElement>(null);
	const laneRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
	const trackRef = React.useRef<HTMLDivElement>(null);
	const movingRef = React.useRef(false);

	const setBars = (on: boolean) => {
		movingRef.current = on;
		setMoving(on);
	};

	// The bars start by themselves unless the visitor asked the system for less motion.
	React.useEffect(() => {
		const query = window.matchMedia("(prefers-reduced-motion: reduce)");
		const apply = () => {
			movingRef.current = !query.matches;
			setMoving(!query.matches);
		};
		const first = window.setTimeout(apply, 0);
		query.addEventListener("change", apply);
		return () => {
			window.clearTimeout(first);
			query.removeEventListener("change", apply);
		};
	}, []);

	// One measurement: collect frame times until there is enough clean data, then keep a live reading.
	React.useEffect(() => {
		let frame = 0;
		let count = 0;
		let lastTick = 0;
		let changed = 0;
		let samples: number[] = [];
		let settled: FrameAnalysis | null = null;
		let liveDropped = 0;
		let previousStamp = 0;
		let trackWidth = trackRef.current?.clientWidth ?? 0;
		const lastStep = [-1, -1, -1];
		const signature = screenSignature();

		const again = (reason: string) => setRun((r) => ({ id: r.id + 1, reason }));

		const tick = () => {
			if (screenSignature() !== signature) {
				again("Screen changed");
				return;
			}
			if (!settled) {
				const a = analyzeFrames(samples);
				setProgress(Math.min(1, (a?.cleanMs ?? 0) / MEASURE_MS));
				if (a && a.cleanMs >= MEASURE_MS) {
					settled = a;
					liveDropped = a.dropped;
					setResult(a);
					setHistory((h) => [{ id: run.id, hz: a.hz, reason: run.reason }, ...h.filter((x) => x.id !== run.id)].slice(0, 5));
				}
			}
			const from = samples.length ? samples[samples.length - 1] - LIVE_MS : 0;
			const recent = analyzeFrames(
				samples.filter((t) => t >= from),
				{ warmupMs: 0 },
			);
			if (settled) samples = samples.filter((t) => t >= from);
			if (!recent) return;
			setLive({ hz: recent.hz, dropped: liveDropped });
			if (!settled) return;
			// Steady at a different rate: power mode, another monitor, or an adaptive screen changing gear.
			const differs = recent.steadyShare >= 0.9 && Math.abs(recent.hz - settled.hz) / settled.hz > 0.05;
			changed = differs ? changed + 1 : 0;
			if (changed >= CHANGED_TICKS) again("Rate changed");
		};

		const draw = (stamp: number) => {
			frame = requestAnimationFrame(draw);
			count++;
			samples.push(stamp);
			if (settled && previousStamp) {
				const missed = Math.round((stamp - previousStamp) / settled.intervalMs) - 1;
				if (missed > 0 && stamp - previousStamp <= 250) liveDropped += missed;
			}
			previousStamp = stamp;

			// Browsers may slow the page down when nothing on it changes, so one dot changes slightly in every frame.
			if (syncRef.current) syncRef.current.style.opacity = count % 2 ? "0.98" : "1";

			if (movingRef.current && trackWidth > 0) {
				const hz = settled?.hz ?? 0;
				const span = trackWidth + BAR_PX;
				// Same speed in every lane; only the number of steps differs.
				const speed = Math.min(720, Math.max(240, trackWidth * 0.6));
				LANES.forEach((lane, i) => {
					const every = lane.fps === Number.POSITIVE_INFINITY ? 1 : hz ? framesPerStep(hz, lane.fps) : null;
					const step = every ? Math.floor(count / every) : Math.floor((stamp * lane.fps) / 1000);
					if (step === lastStep[i]) return;
					lastStep[i] = step;
					const bar = laneRefs.current[i];
					if (bar) bar.style.transform = `translate3d(${((stamp * speed) / 1000) % span - BAR_PX}px,0,0)`;
				});
			}
			if (stamp - lastTick >= TICK_MS) {
				lastTick = stamp;
				tick();
			}
		};
		frame = requestAnimationFrame(draw);

		const onVisible = () => {
			if (document.visibilityState === "visible") again("Tab shown again");
		};
		const onResize = () => {
			trackWidth = trackRef.current?.clientWidth ?? 0;
		};
		document.addEventListener("visibilitychange", onVisible);
		window.addEventListener("resize", onResize);
		return () => {
			cancelAnimationFrame(frame);
			document.removeEventListener("visibilitychange", onVisible);
			window.removeEventListener("resize", onResize);
		};
	}, [run]);

	// A new run clears the old result during render, so no stale figure is shown.
	const [shownRun, setShownRun] = React.useState(run.id);
	if (shownRun !== run.id) {
		setShownRun(run.id);
		setResult(null);
		setLive(null);
		setProgress(0);
	}

	const match = result ? matchRate(result.hz) : null;
	const confidence = result ? rateConfidence(result) : null;
	const liveHz = live ? live.hz.toFixed(1) : "–";
	const fullLabel = result ? `Full rate, ${result.hz.toFixed(0)} fps` : "Full rate";

	let meaning = "";
	if (result && match) {
		const reading = result.hz.toFixed(1);
		if (match.matches) {
			meaning =
				match.rate === 60
					? "Your browser is drawing at the 60 Hz rate. That is normal for most laptops, office monitors and TVs. If your screen is sold as faster, see the settings below."
					: `Your browser is drawing at the ${match.rate} Hz rate, one picture every ${result.intervalMs.toFixed(1)} ms.`;
		} else if (match.halfOf) {
			meaning = `${reading} Hz is half of ${match.halfOf} Hz. A page that runs at half speed usually means power saving: a phone's low power mode, a laptop on battery, or the browser's energy saver.`;
		} else {
			meaning = `${reading} Hz is not within ${MATCH_TOLERANCE * 100}% of a rate screens are usually sold with. The nearest is ${match.rate} Hz. A custom rate, an adaptive screen or a busy computer can cause this.`;
		}
	}

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Gauge className="h-4 w-4" aria-hidden="true" />} title="Your refresh rate" subtitle="Starts by itself. Keep this tab in front for about 5 seconds." />
						<div className="flex flex-wrap items-end gap-x-3 gap-y-1">
							<span className="font-mono text-6xl font-bold leading-none tracking-tight text-(--color-text-primary)">{result ? result.hz.toFixed(1) : liveHz}</span>
							<span className="text-2xl leading-none text-(--color-text-secondary)">Hz</span>
							<span className="text-sm text-(--color-text-secondary)">
								{result && match ? (match.matches ? `Nearest common rate: ${match.rate} Hz` : `No close match (nearest: ${match.rate} Hz)`) : "Measuring…"}
							</span>
							<span ref={syncRef} aria-hidden="true" className={cn("mb-1.5 h-1.5 w-1.5 bg-(--color-accent)", DS.radius.full)} />
						</div>
						<Progress value={result ? 100 : Math.round(progress * 100)} aria-label="Measurement progress" />
						<p className="min-h-16 text-sm leading-relaxed">{meaning || "Collecting 4 seconds of frames after a short warm-up."}</p>
						<p role="status" className="sr-only">
							{result && match ? `Refresh rate ${result.hz.toFixed(1)} hertz. ${meaning} Confidence ${confidence}. ${result.dropped} dropped frames.` : ""}
						</p>
						<div className="flex flex-wrap items-center gap-3">
							<Button type="button" onClick={() => setRun((r) => ({ id: r.id + 1, reason: "Measured again" }))}>
								<RotateCcw className="h-4 w-4" aria-hidden="true" />
								Measure again
							</Button>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Details" />
						<dl className="space-y-3 text-sm">
							<div className="flex justify-between gap-4">
								<dt className="text-(--color-text-secondary)">Live reading</dt>
								<dd className="font-mono font-semibold">{liveHz} Hz</dd>
							</div>
							<div className="flex justify-between gap-4">
								<dt className="text-(--color-text-secondary)">Time per frame</dt>
								<dd className="font-mono font-semibold">{result ? `${result.intervalMs.toFixed(2)} ms` : "–"}</dd>
							</div>
							<div className="flex justify-between gap-4">
								<dt className="text-(--color-text-secondary)">Dropped while measuring</dt>
								<dd className="font-mono font-semibold">{result ? `${result.dropped} of ${result.intervals + result.dropped}` : "–"}</dd>
							</div>
							<div className="flex justify-between gap-4">
								<dt className="text-(--color-text-secondary)">Dropped since the start</dt>
								<dd className="font-mono font-semibold">{result && live ? live.dropped : "–"}</dd>
							</div>
							<div>
								<dt className="text-(--color-text-secondary)">Confidence</dt>
								<dd className="mt-1 min-h-10">{confidence ? CONFIDENCE_TEXT[confidence] : "–"}</dd>
							</div>
						</dl>
						{history.length > 1 && (
							<div className={DS.panel.divider}>
								<p className="mb-2 text-sm text-(--color-text-secondary)">Readings this visit</p>
								<ul className="space-y-1 text-sm">
									{history.map((h) => (
										<li key={h.id} className="flex justify-between gap-4">
											<span>{h.reason}</span>
											<span className="font-mono">{h.hz.toFixed(1)} Hz</span>
										</li>
									))}
								</ul>
							</div>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<ToolSectionTitle title="See the difference" subtitle="All three bars move at the same speed. Only the number of steps per second differs. Follow one bar with your eyes." />
				<div className="space-y-3">
					{LANES.map((lane, i) => (
						<div key={lane.id} className="space-y-1">
							<p className="text-sm">{lane.id === "full" ? fullLabel : `${lane.fps} fps`}</p>
							<div ref={i === 0 ? trackRef : undefined} aria-hidden="true" className={cn("relative h-12 overflow-hidden bg-(--color-background-muted)", DS.radius.lg)}>
								<span
									ref={(el) => {
										laneRefs.current[i] = el;
									}}
									className="absolute inset-y-0 left-0 bg-(--color-text-primary)"
									style={{ width: BAR_PX }}
								/>
							</div>
						</div>
					))}
				</div>
				<div className="flex flex-wrap items-center gap-3">
					<Button type="button" variant="outline" onClick={() => setBars(!moving)}>
						{moving ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
						{moving ? "Pause bars" : "Start moving bars"}
					</Button>
					{result && (
						<p className="text-sm text-(--color-text-secondary)">
							{result.hz <= 32
								? "Your browser draws no faster than 30 fps now, so all three bars look the same."
								: result.hz <= 63
									? "Your browser draws no faster than 60 fps now, so the lower two bars look the same."
									: framesPerStep(result.hz, 60) === null
										? `${result.hz.toFixed(0)} is not a multiple of 60, so the 60 fps bar moves a little unevenly, as 60 fps video does on this screen.`
										: "The full-rate bar should look sharper and smoother than the 60 fps bar."}
						</p>
					)}
				</div>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="Lower than you expected?" />
				<p className="text-sm leading-relaxed">
					This is the rate at which your browser draws pages. A website cannot read the panel&apos;s own setting. Battery saver, a limit in the browser or a variable refresh rate can make the reading
					lower than the setting, so check the setting too.
				</p>
				<ToolModeTabs tabs={PLATFORMS} value={platform} onChange={setPlatform} ariaLabel="Operating system" />
				<ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
					{STEPS[platform].map((step) => (
						<li key={step}>{step}</li>
					))}
				</ul>
			</ToolPanel>
		</ToolShell>
	);
}

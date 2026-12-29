"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { BarChart3, Calculator, MousePointerClick, Trophy } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolModeTabs,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { useToolStorage } from "@/hooks/useToolStorage";
import { cn } from "@/lib/utils";
import {
	CPS_DURATIONS,
	QUIET_MS,
	bestKey,
	cleanBests,
	liveCps,
	newRun,
	pressesInLastSecond,
	registerPress,
	runEnd,
	scorePresses,
	tickRun,
	withBest,
	type BestScores,
	type CpsMode,
	type CpsRun,
	type CpsScore,
} from "@/lib/device/cps-score";

const MODE_TABS = [
	{ value: "click", label: "Click or tap" },
	{ value: "space", label: "Spacebar" },
];
const DURATION_TABS = CPS_DURATIONS.map((d) => ({ value: String(d), label: String(d) }));
const NO_BESTS: BestScores = {};

const noun = (mode: CpsMode, count: number) =>
	mode === "click" ? (count === 1 ? "click" : "clicks") : count === 1 ? "press" : "presses";
const seconds = (n: number) => (n === 1 ? "1 second" : `${n} seconds`);
const cps = (n: number) => n.toFixed(2);

interface FinishedRun {
	score: CpsScore;
	mode: CpsMode;
	late: number;
	/** Best before this run; 0 when there was none. */
	previousBest: number;
}

export default function CpsTest() {
	const [mode, setMode] = useState<CpsMode>("click");
	const [duration, setDuration] = useState(5);
	const [run, setRun] = useState<CpsRun>(() => newRun(5));
	const [now, setNow] = useState(0);
	const [finished, setFinished] = useState<FinishedRun | null>(null);
	const [notice, setNotice] = useState("");
	const [storedBests, setStoredBests, bestStorage] = useToolStorage<BestScores>("cps-test", "best", NO_BESTS);
	const bests = cleanBests(storedBests);

	const padRef = useRef<HTMLButtonElement>(null);
	const tabsRef = useRef<HTMLDivElement>(null);
	const runRef = useRef(run);
	const bestsRef = useRef(bests);
	bestsRef.current = bests;
	const previousBestRef = useRef(0);

	const active = run.phase === "running" || run.phase === "cooldown";

	const apply = useCallback((next: CpsRun) => {
		if (next === runRef.current) return;
		runRef.current = next;
		setRun(next);
	}, []);

	const restart = useCallback(
		(nextDuration: number, message = "") => {
			apply(newRun(nextDuration));
			setNotice(message);
		},
		[apply],
	);

	const press = useCallback(
		(t: number) => {
			const before = runRef.current.phase;
			if (before === "ready" || before === "done") {
				previousBestRef.current = bestsRef.current[bestKey(mode, runRef.current.durationSec)] ?? 0;
				setNotice("");
			}
			setNow(t);
			apply(registerPress(runRef.current, t));
		},
		[apply, mode],
	);

	// The clock only drives the display and closes the run. Presses are placed by
	// their own event timestamps, so a slow frame cannot change the score.
	useEffect(() => {
		if (!active) return;
		let frame = 0;
		const step = () => {
			const t = performance.now();
			setNow(t);
			apply(tickRun(runRef.current, t));
			frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(frame);
	}, [active, apply]);

	// Score the run once its time is up. A press made in time but delivered late
	// changes `presses`, so the score follows it.
	useEffect(() => {
		if (run.phase !== "cooldown") return;
		const score = scorePresses(run.presses, run.durationSec);
		setFinished({ score, mode, late: run.late, previousBest: previousBestRef.current });
	}, [run.phase, run.presses, run.durationSec, run.late, mode]);

	useEffect(() => {
		if (run.phase !== "cooldown") return;
		const clicks = run.presses.length;
		setStoredBests((stored) => withBest(stored, bestKey(mode, run.durationSec), clicks));
	}, [run.phase, run.presses, run.durationSec, mode, setStoredBests]);

	// A run that continues in a hidden or unfocused page would only record a gap.
	useEffect(() => {
		if (run.phase !== "running") return;
		const stop = () => restart(runRef.current.durationSec, "The page lost focus, so that run was stopped and not scored.");
		const onVisibility = () => document.hidden && stop();
		window.addEventListener("blur", stop);
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			window.removeEventListener("blur", stop);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [run.phase, restart]);

	useEffect(() => {
		if (mode !== "space") return;
		// Space belongs to the test unless another control on the page needs it.
		// The tabs already chosen here do nothing on Space, so they are fair game.
		const isOurs = (target: EventTarget | null) => {
			if (!(target instanceof Element)) return true;
			const control = target.closest(
				"button, a, input, textarea, select, summary, [contenteditable='true'], [role='tab'], [role='button'], [role='dialog']",
			);
			if (!control || control === padRef.current) return true;
			return Boolean(tabsRef.current?.contains(control)) && control.getAttribute("aria-selected") === "true";
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.code !== "Space" || event.ctrlKey || event.altKey || event.metaKey || !isOurs(event.target)) return;
			event.preventDefault();
			if (event.type === "keydown" && !event.repeat) press(event.timeStamp);
		};
		window.addEventListener("keydown", onKey);
		window.addEventListener("keyup", onKey);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.removeEventListener("keyup", onKey);
		};
	}, [mode, press]);

	const changeMode = (value: string) => {
		if (value === mode) return;
		setMode(value as CpsMode);
		setFinished(null);
		restart(duration);
	};
	const changeDuration = (value: string) => {
		if (Number(value) === duration) return;
		setDuration(Number(value));
		setFinished(null);
		restart(Number(value));
	};

	const end = runEnd(run);
	const elapsedMs = run.startedAt === null ? 0 : Math.max(0, Math.min(now, end ?? now) - run.startedAt);
	const running = run.phase === "running";
	const count = run.presses.length;
	const secondsLeft = Math.max(0, duration - elapsedMs / 1000);
	const best = bests[bestKey(mode, duration)];

	const idleTitle = mode === "click" ? "Click or tap here to start" : "Press the spacebar to start";

	return (
		<ToolShell>
			<ToolPanel>
				<div ref={tabsRef} className="grid grid-cols-1 md:grid-cols-12 gap-4">
					<div className="space-y-1 md:col-span-5">
						<p aria-hidden="true" className="text-xs text-(--color-text-secondary)">What to count</p>
						<ToolModeTabs tabs={MODE_TABS} value={mode} onChange={changeMode} ariaLabel="What to count" />
					</div>
					<div className="space-y-1 md:col-span-7">
						<p aria-hidden="true" className="text-xs text-(--color-text-secondary)">Test length in seconds</p>
						<ToolModeTabs tabs={DURATION_TABS} value={String(duration)} onChange={changeDuration} ariaLabel="Test length in seconds" />
					</div>
				</div>

				<dl className={DS.kpiBar.container}>
					<Kpi label="Time left" value={`${secondsLeft.toFixed(1)} s`} />
					<Kpi label={mode === "click" ? "Clicks" : "Presses"} value={String(count)} />
					<Kpi label="CPS so far" value={run.startedAt === null ? "0.00" : cps(liveCps(run.presses, run.startedAt, run.startedAt + elapsedMs))} />
					<Kpi
						label="In the last second"
						value={String(running ? pressesInLastSecond(run.presses, now) : 0)}
					/>
				</dl>

				<button
					ref={padRef}
					type="button"
					aria-label={mode === "click" ? `${idleTitle}, then keep clicking` : `${idleTitle}, then keep pressing it`}
					onPointerDown={(event) => {
						if (mode === "space") {
							if (!active) setNotice("Spacebar mode counts the space key only. Choose Click or tap to test a mouse or finger.");
							return;
						}
						if (event.pointerType === "mouse" && event.button !== 0) return;
						press(event.timeStamp);
					}}
					onKeyDown={(event) => {
						if (mode === "click" && !active && !event.repeat && (event.key === " " || event.key === "Enter")) {
							event.preventDefault();
							setNotice("This mode counts clicks and taps. Choose Spacebar to test with the keyboard.");
						}
					}}
					onContextMenu={(event) => active && event.preventDefault()}
					style={{ touchAction: active ? "none" : "manipulation", WebkitTouchCallout: "none" }}
					className={cn(
						"relative flex h-60 sm:h-72 w-full select-none flex-col items-center justify-center gap-2 overflow-hidden border-2 px-4 text-center cursor-pointer",
						"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
						DS.radius.xl,
						running
							? "border-(--color-accent) bg-(--color-background-card)"
							: "border-(--color-border-emphasized) bg-(--color-background-muted)",
						run.phase === "cooldown" && "cursor-not-allowed",
					)}
				>
					<span
						aria-hidden="true"
						className="absolute inset-x-0 top-0 h-1.5 origin-left bg-(--color-accent)"
						style={{ transform: `scaleX(${active ? Math.max(0, 1 - elapsedMs / (duration * 1000)) : 0})` }}
					/>
					{running ? (
						<>
							<span className="text-6xl sm:text-7xl font-bold tabular-nums text-(--color-text-primary)">{count}</span>
							<span className="text-sm text-(--color-text-secondary)">
								{noun(mode, count)}, {secondsLeft.toFixed(1)} s left
							</span>
						</>
					) : run.phase === "cooldown" ? (
						<>
							<span className="text-2xl sm:text-3xl font-bold text-(--color-text-primary)">Time is up. Stop {mode === "click" ? "clicking" : "pressing"}.</span>
							<span className="max-w-sm text-sm text-(--color-text-secondary)">
								The pad unlocks {QUIET_MS / 1000} seconds after your last {noun(mode, 1)}, so extra {noun(mode, 2)} cannot start a new run.
							</span>
						</>
					) : (
						<>
							<MousePointerClick aria-hidden="true" className={cn("h-8 w-8 text-(--color-text-secondary)", mode === "space" && "hidden")} />
							<span className="text-xl sm:text-2xl font-bold text-(--color-text-primary)">
								{run.phase === "done" ? (mode === "click" ? "Click or tap to go again" : "Press the spacebar to go again") : idleTitle}
							</span>
							<span className="max-w-sm text-sm text-(--color-text-secondary)">
								Your first {noun(mode, 1)} starts the {duration}-second clock and counts as number 1.
								{mode === "space" && " Holding the key down counts once."}
							</span>
						</>
					)}
				</button>

				<div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
					<p role="status" className="text-sm text-(--color-text-secondary)">
						{notice ||
							(finished && !running
								? `Result: ${finished.score.clicks} ${noun(mode, finished.score.clicks)} in ${seconds(duration)} is ${cps(finished.score.averageCps)} CPS. Details are below.`
								: best
									? `Your best at ${seconds(duration)}: ${best} ${noun(mode, best)} (${cps(best / duration)} CPS).`
									: `No ${duration}-second score saved on this device yet.`)}
					</p>
					<Button type="button" variant="outline" size="sm" disabled={!running} onClick={() => restart(duration, "Run cancelled.")}>
						Cancel run
					</Button>
				</div>
			</ToolPanel>

			<ResultPanel finished={finished} />

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Trophy className="h-4 w-4" aria-hidden="true" />} title="Best scores on this device" />
						<BestTable bests={bests} onClear={bestStorage.clearStorage} />
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<Calculator className="h-4 w-4" aria-hidden="true" />} title="How CPS is worked out" />
						<div className="space-y-3 text-sm text-(--color-text-secondary) leading-relaxed">
							<p className="font-semibold text-(--color-text-primary)">CPS = counted clicks ÷ length of the test in seconds</p>
							<p>
								The clock starts on your first click, at time 0. Every click is placed by the timestamp the browser gives it. A click at or after
								the end is not counted.
							</p>
							<p>Peak is the most clicks inside any one-second stretch, even one that starts halfway through a second.</p>
							<p>While you click, the first second is divided by one full second. After that, CPS so far uses the time that has passed.</p>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

function Kpi({ label, value }: { label: string; value: string }) {
	return (
		<div className={DS.kpiBar.item}>
			<dt className={DS.kpiBar.label}>{label}</dt>
			<dd className={cn(DS.kpiBar.value, "tabular-nums")}>{value}</dd>
		</div>
	);
}

const ResultPanel = memo(function ResultPanel({ finished }: { finished: FinishedRun | null }) {
	if (!finished) {
		return (
			<ToolPanel>
				<ToolSectionTitle icon={<BarChart3 className="h-4 w-4" aria-hidden="true" />} title="Result" />
				<p className="text-sm text-(--color-text-secondary)">
					Finish a run to see your average CPS, your fastest second, a bar for every second and how even your rhythm was.
				</p>
			</ToolPanel>
		);
	}
	const { score, mode, late, previousBest } = finished;
	const isBest = score.clicks > previousBest;
	const gaps = score.gaps;
	return (
		<ToolPanel>
			<ToolSectionTitle
				icon={<BarChart3 className="h-4 w-4" aria-hidden="true" />}
				title={`Result: ${mode === "click" ? "click or tap" : "spacebar"}, ${seconds(score.durationSec)}`}
			/>
			<div className="space-y-1">
				<p className="text-4xl font-bold tabular-nums text-(--color-text-primary)">{cps(score.averageCps)} CPS</p>
				<p className="text-sm text-(--color-text-secondary)">
					{score.clicks} {noun(mode, score.clicks)} ÷ {seconds(score.durationSec)} = {cps(score.averageCps)} CPS.{" "}
					{isBest
						? previousBest > 0
							? `New best: ${score.clicks - previousBest} more than before.`
							: "Saved as your first score for this test."
						: score.clicks === previousBest
							? "Equal to your best."
							: `Your best is ${previousBest}.`}
				</p>
			</div>
			<dl className={cn(DS.kpiBar.container, "sm:grid-cols-3")}>
				<Kpi label="Peak one-second CPS" value={String(score.peakCps)} />
				<Kpi label="Average gap" value={gaps ? `${Math.round(gaps.meanMs)} ms` : "Too few clicks"} />
				<Kpi label="Shortest and longest gap" value={gaps ? `${Math.round(gaps.shortestMs)} to ${Math.round(gaps.longestMs)} ms` : "Too few clicks"} />
			</dl>
			<p className="text-sm text-(--color-text-secondary)">
				{gaps ? (
					<>
						<strong className="text-(--color-text-primary)">
							Consistency: gaps spread ±{Math.round(gaps.spreadMs)} ms around the average ({Math.round(gaps.spreadPercent)}%).
						</strong>{" "}
						This is the standard deviation of the time between clicks. A smaller number means a steadier rhythm.
					</>
				) : (
					"Consistency needs at least three clicks in one run."
				)}
				{late > 0 && ` ${late} ${noun(mode, late)} landed after time was up and ${late === 1 ? "was" : "were"} not counted.`}
			</p>
			{score.durationSec > 1 ? (
				<PerSecondChart perSecond={score.perSecond} mode={mode} />
			) : (
				<p className="text-xs text-(--color-text-secondary)">The second-by-second chart needs a test of 5 seconds or longer.</p>
			)}
		</ToolPanel>
	);
});

function PerSecondChart({ perSecond, mode }: { perSecond: number[]; mode: CpsMode }) {
	const [hovered, setHovered] = useState<number | null>(null);
	const total = perSecond.length;
	const max = Math.max(1, ...perSecond);
	const labelAll = total <= 10;
	const tickEvery = labelAll ? 1 : total <= 30 ? 5 : total <= 60 ? 10 : 20;
	const low = Math.min(...perSecond);
	return (
		<div className={cn(DS.panel.divider, "space-y-3")}>
			<div className="flex flex-wrap items-baseline justify-between gap-2">
				<p className="text-sm font-semibold text-(--color-text-primary)">{mode === "click" ? "Clicks" : "Presses"} in each second</p>
				<p className="text-xs tabular-nums text-(--color-text-secondary)">
					{hovered === null ? `Most ${max}, fewest ${low}` : `Second ${hovered + 1}: ${perSecond[hovered]} ${noun(mode, perSecond[hovered])}`}
				</p>
			</div>
			<div aria-hidden="true">
				<div
					className={cn("relative flex h-36 items-end border-b border-(--color-border-emphasized) pt-5", total > 30 ? "gap-px" : "gap-0.5")}
					onPointerLeave={() => setHovered(null)}
				>
					{perSecond.map((value, i) => (
						<div
							key={i}
							onPointerEnter={() => setHovered(i)}
							data-second={i + 1}
							className="flex h-full min-w-0 flex-1 items-end justify-center"
						>
							{/* The value sits above the bar, outside its height, so bars stay in proportion. */}
							<div
								className={cn(
									"relative w-full max-w-6 bg-(--color-accent)",
									total <= 30 && "rounded-t-(--radius-inner)",
									hovered !== null && hovered !== i && "opacity-50",
								)}
								style={{ height: `${(value / max) * 100}%` }}
							>
								{labelAll && (
									<span className="absolute inset-x-0 bottom-full pb-0.5 text-center text-xs tabular-nums text-(--color-text-primary)">{value}</span>
								)}
							</div>
						</div>
					))}
				</div>
				<div className={cn("flex pt-1", total > 30 ? "gap-px" : "gap-0.5")}>
					{perSecond.map((_, i) => (
						<span key={i} className="relative h-4 min-w-0 flex-1 text-center text-[11px] tabular-nums text-(--color-text-secondary)">
							{(i + 1) % tickEvery === 0 && <span className="absolute left-1/2 -translate-x-1/2">{i + 1}</span>}
						</span>
					))}
				</div>
				<p className="text-center text-xs text-(--color-text-secondary)">Second of the test</p>
			</div>
			<details className="text-sm">
				<summary className="cursor-pointer text-(--color-text-secondary)">Show the numbers as a table</summary>
				<div className="mt-2 max-h-64 overflow-y-auto">
					<table className="w-full text-sm">
						<thead>
							<tr className="text-left text-(--color-text-secondary)">
								<th scope="col" className="py-1.5 pr-4 font-medium">Second</th>
								<th scope="col" className="py-1.5 font-medium">{mode === "click" ? "Clicks" : "Presses"}</th>
							</tr>
						</thead>
						<tbody>
							{perSecond.map((value, i) => (
								<tr key={i} className="border-t border-(--color-border)">
									<td className="py-1 pr-4 tabular-nums">{i + 1}</td>
									<td className="py-1 tabular-nums">{value}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</details>
		</div>
	);
}

function BestTable({ bests, onClear }: { bests: BestScores; onClear: () => void }) {
	const [asking, setAsking] = useState(false);
	const cell = (mode: CpsMode, duration: number) => {
		const clicks = bests[bestKey(mode, duration)];
		return clicks ? `${cps(clicks / duration)} CPS (${clicks})` : "None yet";
	};
	const hasAny = Object.keys(bests).length > 0;
	return (
		<>
			<table className="w-full text-sm">
				<thead>
					<tr className="text-left text-(--color-text-secondary)">
						<th scope="col" className="py-1.5 pr-3 font-medium">Length</th>
						<th scope="col" className="py-1.5 pr-3 font-medium">Click or tap</th>
						<th scope="col" className="py-1.5 font-medium">Spacebar</th>
					</tr>
				</thead>
				<tbody>
					{CPS_DURATIONS.map((d) => (
						<tr key={d} className="border-t border-(--color-border)">
							<th scope="row" className="py-1.5 pr-3 text-left font-normal">{d} s</th>
							<td className="py-1.5 pr-3 tabular-nums">{cell("click", d)}</td>
							<td className="py-1.5 tabular-nums">{cell("space", d)}</td>
						</tr>
					))}
				</tbody>
			</table>
			<div className="flex flex-wrap items-center gap-2">
				{asking ? (
					<>
						<span className="text-sm">Delete every saved score?</span>
						<Button
							type="button"
							variant="destructive"
							size="sm"
							onClick={() => {
								onClear();
								setAsking(false);
							}}
						>
							Delete scores
						</Button>
						<Button type="button" variant="outline" size="sm" onClick={() => setAsking(false)}>
							Keep them
						</Button>
					</>
				) : (
					<Button type="button" variant="outline" size="sm" disabled={!hasAny} onClick={() => setAsking(true)}>
						Clear best scores
					</Button>
				)}
			</div>
		</>
	);
}

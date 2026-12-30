"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Download, Flag, Pause, Play, RotateCcw } from "lucide-react";
import { ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { CopyButton } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { useTabTitle } from "@/hooks/useTabTitle";
import { lapRows, lapsText, NEW_STOPWATCH, readStopwatch, stopwatchElapsed, stopwatchText, type StopwatchState } from "@/lib/datetime/clock";
import { startTicker } from "@/lib/datetime/ticker";

/** Belongs to this tab, so a reload does not lose a run and two tabs do not share one. */
const STORE = "sopkit_stopwatch_run";

const LapTable = memo(function LapTable({ laps }: { laps: number[] }) {
	const rows = lapRows(laps).reverse();
	return (
		<div className="max-h-96 overflow-auto">
			<table className="w-full text-sm tabular-nums">
				<thead>
					<tr className="text-left text-(--color-text-secondary)">
						<th scope="col" className="py-2 pr-3 font-medium">Lap</th>
						<th scope="col" className="py-2 pr-3 font-medium">Lap time</th>
						<th scope="col" className="py-2 font-medium">Total</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((lap) => (
						<tr key={lap.number} className="border-t border-(--color-border)">
							<th scope="row" className="py-2 pr-3 text-left font-normal">{lap.number}</th>
							<td className="py-2 pr-3 font-semibold">
								{stopwatchText(lap.lapMs)}
								{lap.note && <span className="ml-2 text-xs font-normal text-(--color-text-secondary)">{lap.note}</span>}
							</td>
							<td className="py-2">{stopwatchText(lap.totalMs)}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
});

export default function Stopwatch() {
	const [state, setState] = useState<StopwatchState>(NEW_STOPWATCH);
	const [now, setNow] = useState(0);
	const [message, setMessage] = useState("");
	const display = useRef<HTMLParagraphElement>(null);

	const apply = useCallback((next: StopwatchState, time: number) => {
		setState(next);
		setNow(time);
		try {
			if (next === NEW_STOPWATCH) sessionStorage.removeItem(STORE);
			else sessionStorage.setItem(STORE, JSON.stringify(next));
		} catch {
			// Storage blocked: works, but a reload would lose the run.
		}
	}, []);

	useEffect(() => {
		try {
			const saved = readStopwatch(sessionStorage.getItem(STORE));
			if (saved) {
				setState(saved);
				setNow(Date.now());
			}
		} catch {
			// Storage blocked.
		}
	}, []);

	const running = state.startedAt !== null;
	const elapsed = stopwatchElapsed(state, now);

	// The digits are written straight to the page on every frame; the rest of the tool updates four times a second.
	useEffect(() => {
		if (!running) return;
		let frame = 0;
		const draw = () => {
			if (display.current) display.current.textContent = stopwatchText(stopwatchElapsed(state, Date.now()));
			frame = requestAnimationFrame(draw);
		};
		frame = requestAnimationFrame(draw);
		const stopTicker = startTicker(() => setNow(Date.now()), 250);
		return () => {
			cancelAnimationFrame(frame);
			stopTicker();
		};
	}, [running, state]);
	// After a stop the exact final time replaces the last frame.
	useEffect(() => {
		if (!running && display.current) display.current.textContent = stopwatchText(elapsed);
	}, [running, elapsed]);

	const started = running || elapsed > 0;
	// Whole seconds in the tab; hundredths there would only flicker.
	useTabTitle(started ? `${stopwatchText(elapsed).slice(0, -3)}${running ? "" : " stopped"} · Stopwatch` : null);

	const toggle = () => {
		const time = Date.now();
		if (running) {
			const total = stopwatchElapsed(state, time);
			apply({ ...state, startedAt: null, bankedMs: total }, time);
			setMessage(`Stopped at ${stopwatchText(total)}`);
		} else {
			apply({ ...state, startedAt: time }, time);
			setMessage("Running");
		}
	};
	const lap = () => {
		if (!running) return;
		const time = Date.now();
		const total = stopwatchElapsed(state, time);
		apply({ ...state, laps: [...state.laps, total] }, time);
		setMessage(`Lap ${state.laps.length + 1}: ${stopwatchText(total - (state.laps[state.laps.length - 1] ?? 0))}`);
	};
	const reset = () => {
		apply(NEW_STOPWATCH, 0);
		setMessage("Reset to zero");
	};
	const download = () => {
		const url = URL.createObjectURL(new Blob([lapsText(state.laps, ",")], { type: "text/csv" }));
		const link = document.createElement("a");
		link.href = url;
		link.download = "stopwatch-laps.csv";
		document.body.append(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
	};

	const onKey = (e: React.KeyboardEvent) => {
		if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
		const key = e.key.toLowerCase();
		if (key === "l") lap();
		else if (key === "r" && !running && started) reset();
		else if (key === " " && e.target === e.currentTarget) toggle();
		else return;
		e.preventDefault();
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div
					tabIndex={0}
					role="group"
					aria-label="Stopwatch. Space starts and stops, L records a lap, R resets."
					onKeyDown={onKey}
					className="space-y-6 rounded-(--radius-container) py-2 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent)"
				>
					<p ref={display} role="timer" aria-live="off" className={`whitespace-nowrap font-bold leading-none tabular-nums tracking-tight ${elapsed >= 3_600_000 ? "text-4xl sm:text-8xl" : "text-6xl sm:text-9xl"}`}>
						00:00.00
					</p>
					<div className="flex flex-wrap justify-center gap-3">
						<Button type="button" size="lg" className="min-h-12 min-w-32" onClick={toggle}>
							{running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
							{running ? "Stop" : started ? "Continue" : "Start"}
						</Button>
						<Button type="button" size="lg" variant="outline" className="min-h-12 min-w-24" onClick={lap} disabled={!running}>
							<Flag className="h-4 w-4" aria-hidden="true" />
							Lap
						</Button>
						<Button type="button" size="lg" variant="outline" className="min-h-12 min-w-24" onClick={reset} disabled={running || !started}>
							<RotateCcw className="h-4 w-4" aria-hidden="true" />
							Reset
						</Button>
					</div>
					<p role="status" className="sr-only">
						{message}
					</p>
					<p className="text-xs text-(--color-text-secondary)">
						{running ? "Stop before you reset, so a stray press cannot wipe a run." : "After you press a button here: Space starts and stops, L is a lap, R resets."}
					</p>
				</div>
			</ToolPanel>
			<ToolPanel>
				<div className="flex flex-wrap items-start justify-between gap-3">
					<ToolSectionTitle title={`Laps (${state.laps.length})`} />
					{state.laps.length > 0 && (
						<div className="flex gap-2">
							<CopyButton text={lapsText(state.laps, "\t")} what="the laps" />
							<Button type="button" variant="outline" size="sm" className="min-h-9" onClick={download}>
								<Download className="h-3.5 w-3.5" aria-hidden="true" />
								CSV
							</Button>
						</div>
					)}
				</div>
				{state.laps.length > 0 ? <LapTable laps={state.laps} /> : <p className="text-sm text-(--color-text-secondary)">Press Lap while the watch runs. The newest lap is on top, and the fastest and slowest are marked.</p>}
			</ToolPanel>
		</ToolShell>
	);
}

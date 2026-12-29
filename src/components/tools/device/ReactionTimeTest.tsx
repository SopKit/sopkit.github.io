"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { Check, Circle, Copy, Ear, Play, RotateCcw, Square, Volume2 } from "lucide-react";
import { ToolShell, ToolPanel, ToolSectionTitle, ToolModeTabs, DS } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
	GUESS_LIMIT_MS,
	judgePress,
	mergeBest,
	MISS_LIMIT_MS,
	parseBest,
	pressTime,
	randomWait,
	ROUNDS,
	soundOnset,
	summarize,
	type BestScores,
	type ReactionMode,
} from "@/lib/device/reaction-stats";
import { median } from "@/lib/device/refresh-stats";

const BEST_KEY = "sopkit_reaction_best";
const TABS = [
	{ value: "visual", label: "Visual" },
	{ value: "sound", label: "Sound" },
];

/** waiting: signal not given yet. go: signal is on screen (visual mode only; sound mode stays in waiting). */
type Phase = "idle" | "waiting" | "go" | "scored" | "early" | "guess" | "missed" | "left" | "done";

const ms = (value: number) => `${Math.round(value)} ms`;
const INPUT_NAMES: Record<string, string> = { mouse: "mouse", touch: "touch", pen: "pen", keyboard: "keyboard", other: "assistive input" };

export default function ReactionTimeTest() {
	const [mode, setMode] = React.useState<ReactionMode>("visual");
	const [phase, setPhase] = React.useState<Phase>("idle");
	const [times, setTimes] = React.useState<number[]>([]);
	const [inputs, setInputs] = React.useState<string[]>([]);
	const [falseStarts, setFalseStarts] = React.useState(0);
	const [lastMs, setLastMs] = React.useState(0);
	const [best, setBest] = React.useState<BestScores>({});
	const [frameMs, setFrameMs] = React.useState<number | null>(null);
	const [soundError, setSoundError] = React.useState("");
	const [copyNote, setCopyNote] = React.useState("");

	const padRef = React.useRef<HTMLButtonElement>(null);
	const timerRef = React.useRef(0);
	const frameRef = React.useRef(0);
	/** When the signal reached the screen, on the performance.now() clock; null until then. */
	const shownAtRef = React.useRef<number | null>(null);
	const audioRef = React.useRef<AudioContext | null>(null);
	const beepRef = React.useRef<{ osc: OscillatorNode; startsAt: number } | null>(null);
	const lastPressRef = React.useRef(0);
	const ignoreClickRef = React.useRef(false);

	const listening = phase === "waiting" || phase === "go";
	const running = phase !== "idle" && phase !== "done";
	const round = times.length + 1;
	const summary = summarize(times);

	const clearRound = React.useCallback(() => {
		window.clearTimeout(timerRef.current);
		cancelAnimationFrame(frameRef.current);
		beepRef.current?.osc.stop();
		beepRef.current = null;
		shownAtRef.current = null;
	}, []);

	React.useEffect(() => {
		const load = window.setTimeout(() => {
			try {
				setBest(parseBest(localStorage.getItem(BEST_KEY)));
			} catch {
				// Storage is blocked: scores are kept until the page is closed.
			}
		}, 0);
		return () => {
			window.clearTimeout(load);
			clearRound();
			void audioRef.current?.close();
			audioRef.current = null;
		};
	}, [clearRound]);

	const saveBest = (next: BestScores) => {
		setBest(next);
		try {
			if (Object.keys(next).length) localStorage.setItem(BEST_KEY, JSON.stringify(next));
			else localStorage.removeItem(BEST_KEY);
		} catch {
			// See above.
		}
	};

	/** Must be called from a click or key press, or the browser keeps the audio context suspended. */
	const openAudio = async (): Promise<AudioContext | null> => {
		try {
			audioRef.current ??= new AudioContext({ latencyHint: "interactive" });
			await audioRef.current.resume();
			if (audioRef.current.state === "running") {
				setSoundError("");
				return audioRef.current;
			}
		} catch {
			// Reported below.
		}
		setSoundError("This browser did not allow sound. Allow sound for this site in the browser settings and try again, or use the Visual test.");
		return null;
	};

	const scheduleBeep = (ctx: AudioContext, delaySeconds: number) => {
		const startsAt = ctx.currentTime + delaySeconds;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.frequency.value = 1000;
		// A 2 ms rise avoids a click without softening the start.
		gain.gain.setValueAtTime(0, startsAt);
		gain.gain.linearRampToValueAtTime(0.5, startsAt + 0.002);
		gain.gain.setValueAtTime(0.5, startsAt + 0.198);
		gain.gain.linearRampToValueAtTime(0, startsAt + 0.2);
		osc.connect(gain).connect(ctx.destination);
		osc.start(startsAt);
		osc.stop(startsAt + 0.2);
		return { osc, startsAt };
	};

	const startRound = async () => {
		clearRound();
		const wait = randomWait(Math.random);
		if (mode === "sound") {
			const ctx = await openAudio();
			if (!ctx) {
				setPhase("idle");
				return;
			}
			beepRef.current = scheduleBeep(ctx, wait / 1000);
			timerRef.current = window.setTimeout(() => {
				clearRound();
				setPhase("missed");
			}, wait + MISS_LIMIT_MS);
		} else {
			timerRef.current = window.setTimeout(() => {
				// First frame: change the panel, so this frame paints it.
				frameRef.current = requestAnimationFrame((first) => {
					flushSync(() => setPhase("go"));
					// Second frame: the browser has handed the changed picture over. Its time stamp starts the clock.
					frameRef.current = requestAnimationFrame((second) => {
						shownAtRef.current = second;
						// Length of a frame on this screen, for the note about delay.
						const stamps = [first, second];
						const sample = (stamp: number) => {
							stamps.push(stamp);
							if (stamps.length < 8) frameRef.current = requestAnimationFrame(sample);
							else setFrameMs(median(stamps.slice(1).map((s, i) => s - stamps[i])));
						};
						frameRef.current = requestAnimationFrame(sample);
					});
				});
				timerRef.current = window.setTimeout(() => {
					clearRound();
					setPhase("missed");
				}, MISS_LIMIT_MS);
			}, wait);
		}
		setPhase("waiting");
	};

	const press = (eventTime: number, input: string) => {
		const now = performance.now();
		const pressedAt = pressTime(eventTime, now);
		lastPressRef.current = now;
		let signalAt = shownAtRef.current;
		const ctx = audioRef.current;
		if (mode === "sound" && ctx && beepRef.current) {
			signalAt = soundOnset(beepRef.current.startsAt, ctx.getOutputTimestamp?.() ?? null, {
				currentTime: ctx.currentTime,
				now,
				latencySeconds: ctx.outputLatency || ctx.baseLatency || 0,
			});
		}
		const verdict = judgePress(pressedAt, signalAt);
		clearRound();
		if (verdict.kind !== "valid") {
			setFalseStarts((n) => n + 1);
			setPhase(verdict.kind);
			return;
		}
		const nextTimes = [...times, verdict.ms];
		setTimes(nextTimes);
		setInputs([...inputs, input]);
		setLastMs(verdict.ms);
		if (nextTimes.length < ROUNDS) {
			setPhase("scored");
			return;
		}
		setPhase("done");
		const run = summarize(nextTimes);
		if (run) saveBest({ ...best, [mode]: mergeBest(best[mode], run) });
	};

	const reset = () => {
		clearRound();
		setTimes([]);
		setInputs([]);
		setFalseStarts(0);
		setCopyNote("");
		setPhase("idle");
	};

	/** Start, next round, or repeat, depending on where the test is. */
	const advance = () => {
		// The second half of a double click must not start the next round.
		if (performance.now() - lastPressRef.current < 500) return;
		if (phase === "done") {
			setTimes([]);
			setInputs([]);
			setFalseStarts(0);
			setCopyNote("");
		}
		void startRound();
	};

	// Space and Enter work wherever the focus is while a round is on, and do not scroll the page.
	const onKey = React.useEffectEvent((event: KeyboardEvent) => {
		if (event.key !== " " && event.key !== "Enter") return;
		const other = event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [role='tab']");
		if (other && other !== padRef.current) return;
		event.preventDefault();
		if (event.type === "keyup" || event.repeat) return;
		if (listening) press(event.timeStamp, "keyboard");
		else advance();
	});
	// A round cannot be fair once the page has been out of view.
	const onHide = React.useEffectEvent(() => {
		if (document.hidden && listening) {
			clearRound();
			setPhase("left");
		}
	});
	React.useEffect(() => {
		if (!running) return;
		window.addEventListener("keydown", onKey);
		window.addEventListener("keyup", onKey);
		document.addEventListener("visibilitychange", onHide);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.removeEventListener("keyup", onKey);
			document.removeEventListener("visibilitychange", onHide);
		};
	}, [running]);

	const onPointerDown = (event: React.PointerEvent) => {
		ignoreClickRef.current = false;
		if (!listening || !event.isPrimary) return;
		// The click that follows this press belongs to the same action.
		ignoreClickRef.current = true;
		press(event.timeStamp, event.pointerType || "mouse");
	};
	const onClick = (event: React.MouseEvent) => {
		if (ignoreClickRef.current) {
			ignoreClickRef.current = false;
			return;
		}
		// Screen readers and switch devices send a click with no pointer event before it.
		if (listening) press(event.timeStamp, "other");
		else advance();
	};

	const copy = async () => {
		if (!summary) return;
		const text = `Reaction time (${mode}): median ${ms(summary.median)}, mean ${ms(summary.mean)}, best ${ms(summary.best)}, spread ${ms(summary.spread)}. Rounds: ${times.map((t) => Math.round(t)).join(", ")} ms.`;
		try {
			await navigator.clipboard.writeText(text);
			setCopyNote("Results copied.");
		} catch {
			setCopyNote("Copying was blocked by the browser. Select the figures and copy them by hand.");
		}
	};

	const signal = mode === "visual" ? "the panel changes" : "you hear the beep";
	const again = "Click, tap or press Space";
	const pad: Record<Phase, { icon: React.ReactNode; title: string; text: string }> = {
		idle: {
			icon: <Play className="h-12 w-12" aria-hidden="true" />,
			title: "Start the test",
			text: `${ROUNDS} rounds. After 2 to 5 seconds ${mode === "visual" ? "this panel fills with colour and says PRESS" : "you hear a beep"}. React as fast as you can.`,
		},
		waiting: {
			icon: mode === "visual" ? <Circle className="h-14 w-14" aria-hidden="true" /> : <Ear className="h-14 w-14" aria-hidden="true" />,
			title: mode === "visual" ? "Wait" : "Listen",
			text: `Round ${round} of ${ROUNDS}. Press when ${signal}.`,
		},
		go: { icon: <Square className="h-20 w-20 fill-current" aria-hidden="true" />, title: "PRESS", text: "Now" },
		scored: {
			icon: <Check className="h-10 w-10" aria-hidden="true" />,
			title: ms(lastMs),
			text: `Round ${times.length} of ${ROUNDS} done. ${again} for round ${round}.`,
		},
		early: {
			icon: <RotateCcw className="h-10 w-10" aria-hidden="true" />,
			title: "Too early",
			text: `You pressed before the signal, so round ${round} does not count. ${again} to repeat it.`,
		},
		guess: {
			icon: <RotateCcw className="h-10 w-10" aria-hidden="true" />,
			title: "Too early",
			text: `Under ${GUESS_LIMIT_MS} ms means the press began before the signal, so round ${round} does not count. ${again} to repeat it.`,
		},
		missed: {
			icon: <RotateCcw className="h-10 w-10" aria-hidden="true" />,
			title: "No press",
			text: `Nothing came in for ${MISS_LIMIT_MS / 1000} seconds after the signal.${mode === "sound" ? " If you heard no beep, check the volume and the silent switch." : ""} ${again} to repeat round ${round}.`,
		},
		left: {
			icon: <RotateCcw className="h-10 w-10" aria-hidden="true" />,
			title: "Round stopped",
			text: `The page was out of view. ${again} to repeat round ${round}.`,
		},
		done: {
			icon: <RotateCcw className="h-10 w-10" aria-hidden="true" />,
			title: summary ? `Median ${ms(summary.median)}` : "",
			text: `Last round ${ms(lastMs)}. All ${ROUNDS} rounds are below. ${again} on this panel to go again.`,
		},
	};
	const view = pad[phase];
	const savedBest = best[mode];
	const uniqueInputs = [...new Set(inputs)];
	const scale = Math.max(...times, 1);

	return (
		<ToolShell>
			<ToolPanel>
				<ToolModeTabs
					tabs={TABS}
					value={mode}
					ariaLabel="Signal type"
					onChange={(value) => {
						reset();
						setMode(value as ReactionMode);
					}}
				/>
				<button
					ref={padRef}
					type="button"
					onPointerDown={onPointerDown}
					onClick={onClick}
					onContextMenu={(event) => event.preventDefault()}
					className={cn(
						"flex min-h-72 w-full select-none flex-col items-center justify-center gap-3 border-4 p-5 text-center [-webkit-touch-callout:none]",
						DS.radius.lg,
						"cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent)",
						listening ? "touch-none" : "touch-manipulation",
						phase === "go"
							? "border-solid border-(--color-accent) bg-(--color-accent) text-(--color-on-accent)"
							: "border-dashed border-(--color-border-emphasized) bg-(--color-background-muted) text-(--color-text-primary)",
					)}
				>
					{view.icon}
					<span className={cn("font-bold tracking-tight", phase === "go" ? "text-5xl sm:text-6xl" : "text-3xl sm:text-4xl")}>{view.title}</span>
					<span className="max-w-md text-sm leading-relaxed">{view.text}</span>
				</button>
				<p role="status" className="sr-only">
					{listening ? "" : phase === "idle" ? "" : `${view.title}. ${view.text}`}
				</p>
				{soundError && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{soundError}
					</p>
				)}
				<div className="flex flex-wrap items-center gap-3">
					{mode === "sound" && !listening && (
						<Button
							type="button"
							variant="outline"
							onClick={async () => {
								const ctx = await openAudio();
								if (ctx) scheduleBeep(ctx, 0.05);
							}}
						>
							<Volume2 className="h-4 w-4" aria-hidden="true" />
							Play test beep
						</Button>
					)}
					{(running || times.length > 0) && (
						<Button type="button" variant="outline" onClick={reset}>
							<RotateCcw className="h-4 w-4" aria-hidden="true" />
							Start over
						</Button>
					)}
					{phase === "done" && (
						<Button type="button" variant="outline" onClick={copy}>
							<Copy className="h-4 w-4" aria-hidden="true" />
							Copy results
						</Button>
					)}
					<span role="status" className="text-sm text-(--color-text-secondary)">
						{copyNote}
					</span>
				</div>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="Your results" subtitle={`${times.length} of ${ROUNDS} rounds${uniqueInputs.length ? `, by ${uniqueInputs.map((i) => INPUT_NAMES[i] ?? i).join(" and ")}` : ""}. Early presses: ${falseStarts}. Spread is the slowest round minus the best.`} />
				<div className={DS.kpiBar.container}>
					{(
						[
							["Median", summary?.median],
							["Mean", summary?.mean],
							["Best round", summary?.best],
							["Spread", summary?.spread],
						] as const
					).map(([label, value]) => (
						<div key={label} className={DS.kpiBar.item}>
							<span className={DS.kpiBar.label}>{label}</span>
							<span className="text-lg font-bold text-(--color-text-primary)">{value === undefined ? "–" : ms(value)}</span>
						</div>
					))}
				</div>
				<ol className="space-y-2">
					{Array.from({ length: ROUNDS }, (_, i) => (
						<li key={i} className="grid grid-cols-[4.5rem_1fr_4rem] items-center gap-3 text-sm">
							<span>Round {i + 1}</span>
							<span aria-hidden="true" className={cn("h-2.5 overflow-hidden bg-(--color-background-muted)", DS.radius.full)}>
								<span className={cn("block h-full bg-(--color-accent)", DS.radius.full)} style={{ width: `${((times[i] ?? 0) / scale) * 100}%` }} />
							</span>
							<span className="text-right font-mono">{times[i] === undefined ? "–" : ms(times[i])}</span>
						</li>
					))}
				</ol>
				<div className={cn(DS.panel.divider, "flex flex-wrap items-center justify-between gap-3")}>
					<p className="text-sm">
						{savedBest ? (
							<>
								Your best on this device ({mode}): median <strong>{ms(savedBest.median)}</strong>, single round <strong>{ms(savedBest.single)}</strong>.
							</>
						) : (
							`Finish ${ROUNDS} rounds and your best ${mode} score is kept in this browser.`
						)}
					</p>
					{savedBest && (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								const rest = { ...best };
								delete rest[mode];
								saveBest(rest);
							}}
						>
							Clear saved best
						</Button>
					)}
				</div>
			</ToolPanel>

			<ToolPanel>
				<ToolSectionTitle title="What your equipment adds" />
				<div className="space-y-3 text-sm leading-relaxed">
					{mode === "visual" ? (
						<p>
							{frameMs
								? `Your browser drew a new picture every ${frameMs.toFixed(1)} ms during the last round (about ${Math.round(1000 / frameMs)} Hz). `
								: "At 60 Hz one frame lasts 16.7 ms, at 144 Hz 6.9 ms. "}
							The clock starts one frame after the panel is drawn, when the browser has handed the picture over. The time the screen then takes to light up, and the time your
							mouse, touchscreen or keyboard takes to report the press, cannot be measured from a web page. Both are included in your figure, so your own reaction is a little faster than shown.
						</p>
					) : (
						<p>
							The clock starts when the browser says the beep leaves the sound output. Bluetooth headphones and speakers can add delay that the browser does not know about, so use
							wired headphones or built-in speakers. That delay, and the time your mouse, touchscreen or keyboard takes to report the press, are included in your figure.
						</p>
					)}
					<p className="text-(--color-text-secondary)">
						{mode === "visual"
							? "For scale: Woods and others (Frontiers in Human Neuroscience, 2015) tested 1,469 adults aged 18 to 65 and measured a mean of 231 ms, or 213 ms after taking off the 17.8 ms their screen and mouse added."
							: "For scale: Jain and others (International Journal of Applied and Basic Medical Research, 2015) tested 120 medical students and found they reacted faster to a beep than to a red circle, so expect a lower figure here than in the Visual test."}
					</p>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}

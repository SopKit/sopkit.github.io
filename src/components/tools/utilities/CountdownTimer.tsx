"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BellOff, Pause, Play, Plus, RotateCcw, Volume2 } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, ErrorText, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { useTabTitle } from "@/hooks/useTabTitle";
import { Alarm, ALARM_SOUNDS, type AlarmSound } from "@/lib/audio/alarm";
import { countdownText, lengthWords, MAX_TIMER_MS, readTimer, settleTimer, timerLeft, timerLength, type TimerState } from "@/lib/datetime/clock";
import { startTicker } from "@/lib/datetime/ticker";

/** The running timer belongs to this tab and survives a reload; the settings are kept for the next visit. */
const RUN_STORE = "sopkit_timer_run";
const SETTINGS_STORE = "sopkit_timer_settings";
const QUICK_MINUTES = [1, 3, 5, 10, 15, 20, 30, 45, 60];
const IDLE: TimerState = { status: "idle" };
const RINGS = { "10": "10 seconds", "60": "1 minute", "300": "5 minutes" } as const;

interface Settings {
	hours: string;
	minutes: string;
	seconds: string;
	sound: AlarmSound | "none";
	volume: number;
	ring: keyof typeof RINGS;
	awake: boolean;
}
const DEFAULTS: Settings = { hours: "0", minutes: "5", seconds: "0", sound: "beep", volume: 70, ring: "60", awake: true };

function readSettings(): Settings {
	try {
		const saved = JSON.parse(localStorage.getItem(SETTINGS_STORE) ?? "null") as Partial<Settings> | null;
		if (!saved) return DEFAULTS;
		const text = (v: unknown, fallback: string) => (typeof v === "string" && /^\d{0,3}$/.test(v) ? v : fallback);
		return {
			hours: text(saved.hours, DEFAULTS.hours),
			minutes: text(saved.minutes, DEFAULTS.minutes),
			seconds: text(saved.seconds, DEFAULTS.seconds),
			sound: saved.sound === "none" || ALARM_SOUNDS.some((s) => s.value === saved.sound) ? saved.sound! : DEFAULTS.sound,
			volume: typeof saved.volume === "number" && saved.volume >= 0 && saved.volume <= 100 ? saved.volume : DEFAULTS.volume,
			ring: saved.ring && saved.ring in RINGS ? saved.ring : DEFAULTS.ring,
			awake: saved.awake !== false,
		};
	} catch {
		return DEFAULTS;
	}
}

const clockTime = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" });

export default function CountdownTimer() {
	const [settings, setSettings] = useState<Settings>(DEFAULTS);
	const [state, setState] = useState<TimerState>(IDLE);
	const [now, setNow] = useState(0);
	const [ringing, setRinging] = useState(false);
	/** The browser has not let this page play sound yet, as after a reload. */
	const [silent, setSilent] = useState(false);
	const [testNote, setTestNote] = useState("");
	const [canStayAwake, setCanStayAwake] = useState(false);
	const alarm = useRef<Alarm | null>(null);
	const latest = useRef({ settings, state });
	latest.current = { settings, state };

	const apply = useCallback((next: TimerState) => {
		setState(next);
		setNow(Date.now());
		try {
			if (next.status === "idle") sessionStorage.removeItem(RUN_STORE);
			else sessionStorage.setItem(RUN_STORE, JSON.stringify(next));
		} catch {
			// Storage blocked: the timer works, but a reload would lose it.
		}
	}, []);
	const change = (part: Partial<Settings>) => {
		const next = { ...settings, ...part };
		setSettings(next);
		try {
			localStorage.setItem(SETTINGS_STORE, JSON.stringify(next));
		} catch {
			// Kept for this visit only.
		}
	};

	useEffect(() => {
		const bell = new Alarm();
		alarm.current = bell;
		setSettings(readSettings());
		setCanStayAwake("wakeLock" in navigator);
		let saved: TimerState | null = null;
		try {
			saved = readTimer(sessionStorage.getItem(RUN_STORE));
		} catch {
			// Storage blocked.
		}
		if (saved) {
			apply(settleTimer(saved, Date.now()));
			if (saved.status === "running") void bell.unlock().then((ok) => setSilent(!ok));
		}
		return () => bell.close();
	}, [apply]);

	const ring = useCallback(async () => {
		const { sound, volume, ring: length } = latest.current.settings;
		if (sound === "none") return;
		const ok = await alarm.current?.unlock();
		setSilent(!ok);
		if (!ok) return;
		alarm.current?.ring(sound, volume, Number(length));
		setRinging(true);
	}, []);

	const status = state.status;
	useEffect(() => {
		if (status !== "running") return;
		return startTicker(() => {
			const time = Date.now();
			setNow(time);
			const next = settleTimer(latest.current.state, time);
			if (next !== latest.current.state) {
				latest.current.state = next;
				apply(next);
				void ring();
			}
		}, 200);
	}, [status, apply, ring]);

	// The sound ends by itself; the button that stops it goes at the same time.
	useEffect(() => {
		if (!ringing) return;
		const id = setTimeout(() => setRinging(false), Number(settings.ring) * 1000);
		return () => clearTimeout(id);
	}, [ringing, settings.ring]);

	// A phone that locks its screen freezes the page, and a frozen page cannot ring.
	const stayAwake = settings.awake && canStayAwake && status === "running";
	useEffect(() => {
		if (!stayAwake) return;
		let lock: WakeLockSentinel | null = null;
		let gone = false;
		const ask = () => {
			if (document.visibilityState !== "visible") return;
			navigator.wakeLock
				.request("screen")
				.then((granted) => {
					if (gone) void granted.release();
					else lock = granted;
				})
				.catch(() => {
					// Refused, for example to save battery. The timer itself is not affected.
				});
		};
		ask();
		document.addEventListener("visibilitychange", ask);
		return () => {
			gone = true;
			document.removeEventListener("visibilitychange", ask);
			void lock?.release().catch(() => {});
		};
	}, [stayAwake]);

	const typed = timerLength(settings.hours, settings.minutes, settings.seconds);
	const idleMs = "ms" in typed ? typed.ms : 0;
	const left = timerLeft(state, now, idleMs);
	const total = state.status === "idle" ? idleMs : state.totalMs;
	const active = status === "running" || status === "paused";
	useTabTitle(status === "idle" ? null : status === "done" ? "Time is up!" : `${countdownText(left)}${status === "paused" ? " paused" : ""} · Timer`);

	const quiet = () => {
		alarm.current?.stop();
		setRinging(false);
	};
	const start = (ms: number) => {
		quiet();
		setTestNote("");
		if (settings.sound !== "none") void alarm.current?.unlock().then((ok) => setSilent(!ok));
		apply({ status: "running", totalMs: ms, endsAt: Date.now() + ms });
	};
	const toggle = () => {
		if (state.status === "running") apply({ status: "paused", totalMs: state.totalMs, leftMs: timerLeft(state, Date.now(), 0) });
		else if (state.status === "paused") {
			if (settings.sound !== "none") void alarm.current?.unlock().then((ok) => setSilent(!ok));
			apply({ status: "running", totalMs: state.totalMs, endsAt: Date.now() + state.leftMs });
		} else if ("ms" in typed) start(typed.ms);
	};
	const addMinute = () => {
		if (state.status === "running" && state.totalMs < MAX_TIMER_MS) apply({ ...state, totalMs: state.totalMs + 60_000, endsAt: state.endsAt + 60_000 });
		if (state.status === "paused" && state.totalMs < MAX_TIMER_MS) apply({ ...state, totalMs: state.totalMs + 60_000, leftMs: state.leftMs + 60_000 });
	};
	const reset = () => {
		quiet();
		apply(IDLE);
	};
	const test = async () => {
		if (settings.sound === "none") return;
		const ok = await alarm.current?.unlock();
		if (!ok) {
			setTestNote("This browser is not letting the page play sound. Check that the tab is not muted and that sound is allowed for this site.");
			return;
		}
		setSilent(false);
		alarm.current?.ring(settings.sound, settings.volume, 3);
		setTestNote(settings.volume === 0 ? "The volume here is at 0, so nothing is heard." : "Playing now. If you hear nothing, turn up the device and check that the tab is not muted.");
	};

	return (
		<ToolShell>
			<ToolPanel>
				<div className="space-y-5 text-center">
					<p
						role="timer"
						aria-live="off"
						className={`font-bold leading-none tabular-nums tracking-tight ${left >= 3_600_000 ? "text-5xl sm:text-8xl" : "text-7xl sm:text-9xl"}`}
					>
						{countdownText(left)}
					</p>
					<Progress value={status === "idle" || total === 0 ? 0 : Math.min(100, ((total - left) / total) * 100)} aria-label="Part of the time that has passed" />
					<div role="status" className="min-h-6 text-sm">
						{state.status === "idle" && <span className="text-(--color-text-secondary)">Press Start, or pick a length below.</span>}
						{state.status === "running" && <span className="text-(--color-text-secondary)">Rings at {clockTime(state.endsAt)}</span>}
						{state.status === "paused" && <span className="text-(--color-text-secondary)">Paused</span>}
						{state.status === "done" && (
							<strong className="text-lg">
								Time is up. {lengthWords(state.totalMs)} ended at {clockTime(state.endedAt)}.
							</strong>
						)}
					</div>
					<div className="flex flex-wrap justify-center gap-3">
						{state.status === "done" ? (
							<>
								{ringing && (
									<Button type="button" size="lg" className="min-h-12" onClick={quiet}>
										<BellOff className="h-4 w-4" aria-hidden="true" />
										Stop the alarm
									</Button>
								)}
								<Button type="button" size="lg" variant={ringing ? "outline" : "default"} className="min-h-12" onClick={() => start(state.totalMs)}>
									<Play className="h-4 w-4" aria-hidden="true" />
									Start again
								</Button>
							</>
						) : (
							<Button type="button" size="lg" className="min-h-12 min-w-32" onClick={toggle} disabled={status === "idle" && "error" in typed}>
								{status === "running" ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
								{status === "running" ? "Pause" : status === "paused" ? "Resume" : "Start"}
							</Button>
						)}
						{active && (
							<Button type="button" size="lg" variant="outline" className="min-h-12" onClick={addMinute}>
								<Plus className="h-4 w-4" aria-hidden="true" />1 minute
							</Button>
						)}
						{status !== "idle" && (
							<Button type="button" size="lg" variant="outline" className="min-h-12" onClick={reset}>
								<RotateCcw className="h-4 w-4" aria-hidden="true" />
								Reset
							</Button>
						)}
					</div>
					{silent && settings.sound !== "none" && active && (
						<div className="space-y-2">
							<p role="alert" className="text-sm font-medium">
								The timer is running, but the browser keeps this page silent until you click on it.
							</p>
							<Button type="button" variant="outline" onClick={() => void test()}>
								<Volume2 className="h-4 w-4" aria-hidden="true" />
								Turn the sound on
							</Button>
						</div>
					)}
				</div>
			</ToolPanel>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Set the time" subtitle={active ? "Press Reset to change the length." : undefined} />
						<div className="grid grid-cols-3 gap-3">
							<ToolField label="Hours" type="number" min="0" max="99" step="1" inputMode="numeric" disabled={active} value={settings.hours} onChange={(e) => change({ hours: e.target.value })} />
							<ToolField label="Minutes" type="number" min="0" max="999" step="1" inputMode="numeric" disabled={active} value={settings.minutes} onChange={(e) => change({ minutes: e.target.value })} />
							<ToolField label="Seconds" type="number" min="0" max="999" step="1" inputMode="numeric" disabled={active} value={settings.seconds} onChange={(e) => change({ seconds: e.target.value })} />
						</div>
						{"error" in typed && !active && <ErrorText>{typed.error}</ErrorText>}
						<div className="space-y-2">
							<p id="timer-quick" className="text-sm font-medium">
								Start at once (minutes)
							</p>
							<div className="flex flex-wrap gap-2" role="group" aria-labelledby="timer-quick">
								{QUICK_MINUTES.map((n) => (
									<Button
										key={n}
										type="button"
										variant="outline"
										className="min-h-11 min-w-12"
										aria-label={`Start a ${n} minute timer`}
										disabled={active}
										onClick={() => {
											change({ hours: "0", minutes: String(n), seconds: "0" });
											start(n * 60_000);
										}}
									>
										{n}
									</Button>
								))}
							</div>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Alarm" />
						<div className="flex items-end gap-2">
							<Choice id="timer-sound" className="flex-1" label="Sound" value={settings.sound} onChange={(v) => change({ sound: v })} options={[...ALARM_SOUNDS, { value: "none", label: "No sound" }]} />
							<Button type="button" variant="outline" className="min-h-11" disabled={settings.sound === "none" || ringing} onClick={() => void test()}>
								<Volume2 className="h-4 w-4" aria-hidden="true" />
								Test
							</Button>
						</div>
						{testNote && (
							<p role="status" className="text-xs text-(--color-text-secondary)">
								{testNote}
							</p>
						)}
						{settings.sound !== "none" && (
							<>
								<div className="space-y-2">
									<Label htmlFor="timer-volume">Volume: {settings.volume}%</Label>
									<Slider id="timer-volume" aria-label="Alarm volume" min={0} max={100} step={5} value={[settings.volume]} onValueChange={([v]) => change({ volume: v })} />
								</div>
								<Choice
									id="timer-ring"
									label="Ring for"
									value={settings.ring}
									onChange={(v) => change({ ring: v })}
									options={(Object.keys(RINGS) as (keyof typeof RINGS)[]).map((value) => ({ value, label: RINGS[value] }))}
								/>
							</>
						)}
						{canStayAwake && <SwitchRow id="timer-awake" label="Keep the screen on" hint="While the timer runs. A phone that locks itself cannot ring." checked={settings.awake} onChange={(on) => change({ awake: on })} />}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

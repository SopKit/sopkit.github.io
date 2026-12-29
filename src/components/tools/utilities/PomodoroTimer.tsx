"use client";

import * as React from "react";
import { Pause, Play, RotateCcw, SkipForward, Timer, Volume2 } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolField,
	ToolSectionTitle,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useTabTitle } from "@/hooks/useTabTitle";
import { startTicker } from "@/lib/datetime/ticker";
import { cn } from "@/lib/utils";
import {
	addFocusToStats,
	clampSettings,
	DEFAULT_POMODORO_SETTINGS,
	formatCountdown,
	initialPomodoroState,
	localDateKey,
	PHASE_LABELS,
	phaseDurationMs,
	pomodoroReducer,
	readPomodoro,
	remainingAt,
	type DailyStats,
	type PomodoroSettings,
} from "@/lib/utilities/pomodoro";

const SETTINGS_KEY = "sopkit_pomodoro_settings";
const STATS_KEY = "sopkit_pomodoro_stats";
const PREFS_KEY = "sopkit_pomodoro_prefs";
/** The running session belongs to this tab and survives a reload. */
const RUN_KEY = "sopkit_pomodoro_run";

function readJson<T>(key: string): T | null {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : null;
	} catch {
		return null;
	}
}

function writeJson(key: string, value: unknown): void {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Storage unavailable (private mode or blocked): keep working in memory.
	}
}

export default function PomodoroTimer() {
	const [state, dispatch] = React.useReducer(pomodoroReducer, undefined, () => initialPomodoroState());
	const [now, setNow] = React.useState(() => Date.now());
	const [draft, setDraft] = React.useState<PomodoroSettings>(DEFAULT_POMODORO_SETTINGS);
	const [sound, setSound] = React.useState(true);
	const [notify, setNotify] = React.useState(false);
	const [notifyNote, setNotifyNote] = React.useState("");
	const [stats, setStats] = React.useState<DailyStats | null>(null);
	const [announcement, setAnnouncement] = React.useState("");
	const [soundNote, setSoundNote] = React.useState("");
	const audioRef = React.useRef<AudioContext | null>(null);
	const handledEndRef = React.useRef(0);
	/** Focus sessions already added to the daily totals. */
	const countedFocusRef = React.useRef(0);
	/** The state of the very first render, which must not overwrite a saved session. */
	const firstStateRef = React.useRef(state);

	// Load saved settings, preferences and today's totals after mount.
	React.useEffect(() => {
		const saved = readJson<PomodoroSettings>(SETTINGS_KEY);
		if (saved) {
			const s = clampSettings({ ...DEFAULT_POMODORO_SETTINGS, ...saved });
			setDraft(s);
			dispatch({ type: "settings", settings: s });
		}
		const prefs = readJson<{ sound?: boolean; notify?: boolean }>(PREFS_KEY);
		if (prefs) {
			setSound(prefs.sound !== false);
			const granted = typeof Notification !== "undefined" && Notification.permission === "granted";
			setNotify(Boolean(prefs.notify) && granted);
		}
		const savedStats = readJson<DailyStats>(STATS_KEY);
		setStats(savedStats && savedStats.date === localDateKey(Date.now()) ? savedStats : null);
		try {
			const run = readPomodoro(sessionStorage.getItem(RUN_KEY));
			if (run) {
				// What was already counted before the reload is not counted again.
				handledEndRef.current = run.lastEnd?.id ?? 0;
				countedFocusRef.current = run.focusCompletedTotal;
				dispatch({ type: "restore", state: run });
				setNow(Date.now());
			}
		} catch {
			// Storage blocked: start fresh.
		}
		return () => {
			void audioRef.current?.close().catch(() => {});
			audioRef.current = null;
		};
	}, []);

	React.useEffect(() => {
		if (state === firstStateRef.current) return;
		try {
			sessionStorage.setItem(RUN_KEY, JSON.stringify(state));
		} catch {
			// A reload would then start fresh.
		}
	}, [state]);

	// Timing comes from Date.now(); the ticker only refreshes the display, in a background tab too.
	React.useEffect(() => {
		if (state.status !== "running") return;
		const tick = () => {
			const t = Date.now();
			setNow(t);
			dispatch({ type: "tick", now: t });
		};
		tick();
		return startTicker(tick, 250);
	}, [state.status]);

	const remaining = remainingAt(state, now);
	const total = phaseDurationMs(state.phase, state.settings);
	const elapsedPct = total > 0 ? Math.min(100, ((total - remaining) / total) * 100) : 0;
	const label = PHASE_LABELS[state.phase];

	// Tab title countdown while a phase is active; restored when idle or unmounted.
	useTabTitle(state.status === "idle" ? null : `${formatCountdown(remaining)} ${state.status === "paused" ? "(paused) " : ""}· ${label}`);

	const beep = React.useCallback(() => {
		const ctx = audioRef.current;
		if (!ctx) return;
		try {
			const start = ctx.currentTime;
			for (let i = 0; i < 3; i++) {
				const osc = ctx.createOscillator();
				const gain = ctx.createGain();
				osc.frequency.value = 880;
				gain.gain.setValueAtTime(0.0001, start + i * 0.35);
				gain.gain.exponentialRampToValueAtTime(0.2, start + i * 0.35 + 0.02);
				gain.gain.exponentialRampToValueAtTime(0.0001, start + i * 0.35 + 0.25);
				osc.connect(gain).connect(ctx.destination);
				osc.start(start + i * 0.35);
				osc.stop(start + i * 0.35 + 0.3);
			}
		} catch {
			// Audio blocked by the browser; the visual and title cues remain.
		}
	}, []);

	// React once to each phase end: sound, notification, stats, announcement.
	React.useEffect(() => {
		const end = state.lastEnd;
		if (!end || end.id === handledEndRef.current) return;
		handledEndRef.current = end.id;
		const message = `${PHASE_LABELS[end.phase]} ${end.completed ? "finished" : "skipped"}. Next: ${PHASE_LABELS[end.next]}.`;
		setAnnouncement(message);
		if (end.completed) {
			if (sound) beep();
			if (notify && typeof Notification !== "undefined" && Notification.permission === "granted") {
				try {
					new Notification("SopKit Pomodoro", { body: message });
				} catch {
					// Some mobile browsers only allow notifications from a service worker.
				}
			}
		}
		// A tab that slept with automatic start on may owe several sessions at once.
		const finished = state.focusCompletedTotal - countedFocusRef.current;
		countedFocusRef.current = state.focusCompletedTotal;
		if (finished > 0) {
			let next = readJson<DailyStats>(STATS_KEY);
			for (let i = 0; i < finished; i++) next = addFocusToStats(next, end.focusMinutes || state.settings.focusMinutes, Date.now());
			writeJson(STATS_KEY, next);
			setStats(next);
		}
	}, [state.lastEnd, state.focusCompletedTotal, state.settings.focusMinutes, sound, notify, beep]);

	const ensureAudio = () => {
		if (audioRef.current) return;
		try {
			const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
			if (Ctor) audioRef.current = new Ctor();
		} catch {
			audioRef.current = null;
		}
	};

	const toggle = () => {
		const t = Date.now();
		setNow(t);
		if (state.status === "running") {
			dispatch({ type: "pause", now: t });
		} else {
			// Audio contexts may only start from a user gesture, so create it here.
			ensureAudio();
			void audioRef.current?.resume?.();
			dispatch({ type: "start", now: t });
		}
	};

	const onRegionKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
		const target = e.target as HTMLElement;
		if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName)) return;
		if (e.key === " " || e.code === "Space") {
			e.preventDefault();
			toggle();
		}
	};

	const testBeep = async () => {
		ensureAudio();
		const ctx = audioRef.current;
		if (ctx && ctx.state !== "running") await Promise.race([ctx.resume(), new Promise((done) => setTimeout(done, 300))]);
		if (ctx?.state === "running") {
			beep();
			setSoundNote("Three beeps are playing. If you hear nothing, turn up the device and check that the tab is not muted.");
		} else setSoundNote("This browser is not letting the page play sound. Allow sound for this site and try again.");
	};

	const updateDraft = (key: keyof PomodoroSettings, value: number | boolean) => {
		const next = { ...draft, [key]: value } as PomodoroSettings;
		setDraft(next);
		if (typeof value === "boolean" || Number.isFinite(value)) {
			const clamped = clampSettings(next);
			dispatch({ type: "settings", settings: clamped });
			writeJson(SETTINGS_KEY, clamped);
		}
	};

	const savePrefs = (next: { sound: boolean; notify: boolean }) => writeJson(PREFS_KEY, next);

	const onNotifyChange = async (checked: boolean) => {
		if (!checked) {
			setNotify(false);
			setNotifyNote("");
			savePrefs({ sound, notify: false });
			return;
		}
		if (typeof Notification === "undefined") {
			setNotifyNote("This browser does not support desktop notifications.");
			return;
		}
		let permission = Notification.permission;
		if (permission === "default") {
			try {
				permission = await Notification.requestPermission();
			} catch {
				permission = "denied";
			}
		}
		if (permission === "granted") {
			setNotify(true);
			setNotifyNote("");
			savePrefs({ sound, notify: true });
		} else {
			setNotify(false);
			setNotifyNote("Notifications are blocked for this site. Allow them in your browser's site settings to use this option.");
		}
	};

	const cycleDots = Array.from({ length: state.settings.longBreakEvery }, (_, i) => i < state.focusCompletedInCycle);

	return (
		<ToolShell>
			<p className="sr-only" aria-live="assertive" role="status">
				{announcement}
			</p>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div
							tabIndex={0}
							role="group"
							aria-label="Pomodoro timer. Press Space to start or pause."
							onKeyDown={onRegionKeyDown}
							className={cn("space-y-5 text-center py-2 focus-visible:outline-2 focus-visible:outline-(--color-accent)", DS.radius.lg)}
						>
							<div className="flex items-center justify-center gap-2">
								<Badge variant={state.phase === "focus" ? "default" : "secondary"}>{label}</Badge>
								{state.status === "paused" && <Badge variant="outline">Paused</Badge>}
							</div>
							<p
								className="text-6xl sm:text-7xl font-bold tabular-nums tracking-tight text-(--color-text-primary)"
								aria-label={`${formatCountdown(remaining)} remaining in ${label}`}
							>
								{formatCountdown(remaining)}
							</p>
							<Progress value={elapsedPct} aria-label={`${label} progress`} />
							<div className="flex flex-wrap items-center justify-center gap-3">
								<Button type="button" onClick={toggle}>
									{state.status === "running" ? (
										<>
											<Pause className="h-4 w-4" aria-hidden="true" /> Pause
										</>
									) : (
										<>
											<Play className="h-4 w-4" aria-hidden="true" /> {state.status === "paused" ? "Resume" : "Start"}
										</>
									)}
								</Button>
								<Button type="button" variant="outline" onClick={() => dispatch({ type: "reset" })}>
									<RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
								</Button>
								<Button type="button" variant="ghost" onClick={() => dispatch({ type: "skip", now: Date.now() })}>
									<SkipForward className="h-4 w-4" aria-hidden="true" /> Skip
								</Button>
							</div>
							<div className="flex items-center justify-center gap-2" aria-label={`${state.focusCompletedInCycle} of ${state.settings.longBreakEvery} focus sessions before the long break`}>
								{cycleDots.map((done, i) => (
									<span
										key={i}
										aria-hidden="true"
										className={cn(
											"h-2.5 w-2.5 border border-(--color-border-emphasized)",
											DS.radius.full,
											done ? "bg-(--color-text-primary)" : "bg-transparent",
										)}
									/>
								))}
							</div>
							<p className="text-xs text-(--color-text-secondary)">
								Space starts or pauses while this panel is focused. The countdown also shows in the browser tab.
							</p>
						</div>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle title="Today" />
						<div className={DS.kpiBar.container}>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Focus minutes</span>
								<span className={DS.kpiBar.value}>{stats?.focusMinutes ?? 0}</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Sessions</span>
								<span className={DS.kpiBar.value}>{stats?.sessions ?? 0}</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>This visit</span>
								<span className={DS.kpiBar.value}>{state.focusCompletedTotal}</span>
							</div>
							<div className={DS.kpiBar.item}>
								<span className={DS.kpiBar.label}>Next long break</span>
								<span className={DS.kpiBar.value}>
									{Math.max(0, state.settings.longBreakEvery - state.focusCompletedInCycle)} left
								</span>
							</div>
						</div>
						<p className="text-xs text-(--color-text-secondary)">
							Only focus sessions that run to zero are counted. Totals are kept in this browser and reset each day.
						</p>
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<Timer className="h-3.5 w-3.5" aria-hidden="true" />} title="Settings" />
						<div className="grid grid-cols-2 gap-4">
							<ToolField
								label="Focus (min)"
								type="number"
								min={1}
								max={180}
								value={Number.isFinite(draft.focusMinutes) ? draft.focusMinutes : ""}
								onChange={(e) => updateDraft("focusMinutes", e.target.valueAsNumber)}
							/>
							<ToolField
								label="Short break (min)"
								type="number"
								min={1}
								max={60}
								value={Number.isFinite(draft.shortBreakMinutes) ? draft.shortBreakMinutes : ""}
								onChange={(e) => updateDraft("shortBreakMinutes", e.target.valueAsNumber)}
							/>
							<ToolField
								label="Long break (min)"
								type="number"
								min={1}
								max={120}
								value={Number.isFinite(draft.longBreakMinutes) ? draft.longBreakMinutes : ""}
								onChange={(e) => updateDraft("longBreakMinutes", e.target.valueAsNumber)}
							/>
							<ToolField
								label="Long break every"
								type="number"
								min={1}
								max={12}
								value={Number.isFinite(draft.longBreakEvery) ? draft.longBreakEvery : ""}
								onChange={(e) => updateDraft("longBreakEvery", e.target.valueAsNumber)}
								hint="focus sessions"
							/>
						</div>
						<p className="text-xs text-(--color-text-secondary)">
							A new length applies at once to an idle timer, or from the next phase if one is running.
						</p>
						<div className={cn(DS.panel.divider, "space-y-4")}>
							<div className="flex items-center justify-between gap-3">
								<Label htmlFor="pomodoro-autostart">Start next phase automatically</Label>
								<Switch
									id="pomodoro-autostart"
									aria-label="Start next phase automatically"
									checked={draft.autoStartNext}
									onCheckedChange={(v) => updateDraft("autoStartNext", v)}
								/>
							</div>
							<div className="flex items-center justify-between gap-3">
								<Label htmlFor="pomodoro-sound">Beep when a phase ends</Label>
								<Switch
									id="pomodoro-sound"
									aria-label="Beep when a phase ends"
									checked={sound}
									onCheckedChange={(v) => {
										setSound(v);
										if (v) ensureAudio();
										savePrefs({ sound: v, notify });
									}}
								/>
							</div>
							<Button type="button" variant="outline" size="sm" onClick={() => void testBeep()}>
								<Volume2 className="h-4 w-4" aria-hidden="true" /> Test the beep
							</Button>
							{soundNote && (
								<p role="status" className="text-xs text-(--color-text-secondary)">
									{soundNote}
								</p>
							)}
							<div className="flex items-center justify-between gap-3">
								<Label htmlFor="pomodoro-notify">Desktop notification</Label>
								<Switch
									id="pomodoro-notify"
									aria-label="Desktop notification"
									checked={notify}
									onCheckedChange={(v) => void onNotifyChange(v)}
								/>
							</div>
							{notifyNote && <p className="text-xs text-(--color-text-secondary)">{notifyNote}</p>}
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

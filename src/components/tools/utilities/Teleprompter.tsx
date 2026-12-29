"use client";

import { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FileText, FlipHorizontal2, Gauge, ListOrdered, Maximize, Minimize, Minus, Pause, Play, Plus, RotateCcw, Type } from "lucide-react";
import {
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { COUNTDOWNS, DEFAULT_SETTINGS, LIMITS, readSettings, type PrompterSettings } from "@/lib/teleprompter/settings";
import {
	advance,
	buildTrack,
	clampWpm,
	contrastRatio,
	formatClock,
	indexAtWord,
	linesFromWordTops,
	MAX_WPM,
	MIN_WPM,
	offsetAtWord,
	parseDuration,
	secondsForWords,
	splitScript,
	stepIndex,
	wordAtOffset,
	wordSpans,
	wpmForDuration,
	type Track,
} from "@/lib/teleprompter/timing";

const STORAGE_KEY = "sopkit-teleprompter-v1";

const SAMPLE_SCRIPT = `Hello, and thank you for watching. This is a sample script, so you can press Start and see how the scrolling feels before you paste your own words.

Read the line between the two arrows. If you are always waiting for the next line, raise the speed. If you are chasing the text, lower it. Small steps of five words a minute are easier to judge than big ones.

Leave a blank line where you want to breathe. Each paragraph also becomes a marker, so you can jump straight back to it when you fluff a sentence.

When it feels right, clear this box and paste your script. It stays saved in this browser, and nothing you type here is uploaded.`;

type Status = "idle" | "counting" | "playing" | "paused" | "done";
type WakeState = "off" | "on" | "unsupported" | "refused";

/** Height of the prompter inside the page. */
const STAGE_HEIGHT = "clamp(18rem, 56vh, 35rem)";

const THEMES = [
	{ name: "White on black", text: "#ffffff", background: "#000000" },
	{ name: "Yellow on black", text: "#ffe600", background: "#000000" },
	{ name: "Green on black", text: "#5cff7a", background: "#000000" },
	{ name: "Black on white", text: "#000000", background: "#ffffff" },
];

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type LegacyFullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type LegacyFullscreenDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };

function fullscreenElement(): Element | null {
	const doc = document as LegacyFullscreenDocument;
	return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function RangeRow({
	label,
	value,
	display,
	min,
	max,
	step,
	onChange,
}: {
	label: string;
	value: number;
	display: string;
	min: number;
	max: number;
	step: number;
	onChange: (value: number) => void;
}) {
	return (
		<div className="space-y-1.5">
			<div className="flex items-baseline justify-between gap-2 text-sm">
				<span className="font-medium">{label}</span>
				<span className="font-mono text-xs text-(--color-text-secondary)">{display}</span>
			</div>
			<Slider aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} />
		</div>
	);
}

function SwitchRow({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
	return (
		<div className="flex items-center gap-2">
			<Switch id={id} checked={checked} onCheckedChange={onChange} />
			<Label htmlFor={id}>{label}</Label>
		</div>
	);
}

export default function Teleprompter() {
	const [script, setScript] = useState(SAMPLE_SCRIPT);
	const [cleared, setCleared] = useState<string | null>(null);
	const [settings, setSettings] = useState<PrompterSettings>(DEFAULT_SETTINGS);
	const [loaded, setLoaded] = useState(false);
	const [saveState, setSaveState] = useState<"idle" | "saved" | "blocked">("idle");
	const [fitText, setFitText] = useState("");

	const [status, setStatus] = useState<Status>("idle");
	const [count, setCount] = useState(0);
	const [shownWord, setShownWord] = useState(0);
	const [wake, setWake] = useState<WakeState>("off");
	const [nativeFull, setNativeFull] = useState(false);
	const [expanded, setExpanded] = useState(false);
	const [barHidden, setBarHidden] = useState(false);
	const [size, setSize] = useState({ width: 0, height: 0 });

	const stageRef = useRef<HTMLDivElement>(null);
	const viewRef = useRef<HTMLDivElement>(null);
	const textRef = useRef<HTMLDivElement>(null);
	const track = useRef<Track>(buildTrack([], 0, 0));
	const word = useRef(0);
	/** After a jump the target line sits exactly on the reading line; this offset then fades out while scrolling. */
	const nudge = useRef(0);
	const statusRef = useRef<Status>("idle");
	const settingsRef = useRef(settings);
	/** True while the reader's finger or wheel is moving the text. */
	const userScroll = useRef({ touch: false, wheelUntil: 0 });

	// Declared before every effect that reads it, so those see the new settings.
	useIsoLayoutEffect(() => {
		settingsRef.current = settings;
	}, [settings]);
	const isFull = nativeFull || expanded;

	const set = useCallback((patch: Partial<PrompterSettings>) => setSettings((s) => ({ ...s, ...patch })), []);
	const setWpm = useCallback((wpm: number) => set({ wpm: clampWpm(wpm) }), [set]);
	const go = useCallback((next: Status) => {
		statusRef.current = next;
		setStatus(next);
	}, []);

	/* ---------------------------- script ---------------------------- */

	const stageScript = useDeferredValue(script);
	const paragraphs = useMemo(() => splitScript(stageScript), [stageScript]);
	const starts = useMemo(() => paragraphs.map((p) => p.startWord), [paragraphs]);
	const last = paragraphs[paragraphs.length - 1];
	const totalWords = last ? last.startWord + last.words : 0;
	const totalSeconds = secondsForWords(totalWords, settings.wpm);
	const secondsLeft = secondsForWords(totalWords - shownWord, settings.wpm);

	/* ------------------------- saved on device ---------------------- */

	useEffect(() => {
		let saved: { script?: unknown; settings?: unknown } | null = null;
		try {
			saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
		} catch {
			// Blocked storage or a damaged entry: start from the sample.
		}
		if (saved && typeof saved.script === "string") setScript(saved.script);
		if (saved?.settings) setSettings(readSettings(saved.settings));
		else {
			if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) set({ stepped: true });
			// 48 px leaves two or three words a line on a phone.
			if (window.innerWidth < 640) set({ fontSize: 34 });
		}
		setLoaded(true);
	}, [set]);

	useEffect(() => {
		if (!loaded) return;
		const save = () => {
			try {
				window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ script, settings }));
				setSaveState("saved");
			} catch {
				setSaveState("blocked");
			}
		};
		const id = window.setTimeout(save, 400);
		// Closing the tab right after a paste must not lose it.
		window.addEventListener("pagehide", save);
		return () => {
			window.clearTimeout(id);
			window.removeEventListener("pagehide", save);
		};
	}, [script, settings, loaded]);

	/* --------------------------- scrolling -------------------------- */

	const lineHeightPx = settings.fontSize * settings.lineHeight;
	const markerY = (size.height * settings.marker) / 100;
	// Before the box is measured the same sum is left to CSS, so the text does not jump when the page wakes up.
	const padTop =
		size.height > 0
			? Math.max(0, markerY - lineHeightPx / 2)
			: `max(0px, calc(${STAGE_HEIGHT} * ${settings.marker / 100} - ${lineHeightPx / 2}px))`;
	const padBottom = size.height > 0 ? Math.max(0, size.height - Math.max(0, markerY - lineHeightPx / 2)) : 0;

	/** Puts the current word on the reading line. */
	const place = useCallback((exact = false) => {
		const view = viewRef.current;
		const text = textRef.current;
		if (!view || !text) return;
		const t = track.current;
		const lines = t.lines;
		const y =
			settingsRef.current.stepped && lines.length > 0 && word.current < t.totalWords
				? lines[indexAtWord(lines.map((l) => l.firstWord), word.current)].top
				: offsetAtWord(t, word.current) + nudge.current;
		view.scrollTop = y;
		// scrollTop snaps to device pixels; the rest is a transform, so slow speeds stay smooth.
		text.style.transform = exact ? "" : `translate3d(0, ${(view.scrollTop - y).toFixed(3)}px, 0)`;
	}, []);

	const jumpTo = useCallback(
		(target: number) => {
			const { lines, totalWords } = track.current;
			word.current = Math.min(totalWords, Math.max(0, target));
			const line = lines[indexAtWord(lines.map((l) => l.firstWord), word.current)];
			nudge.current = line && line.firstWord === word.current ? line.top - offsetAtWord(track.current, word.current) : 0;
			setShownWord(word.current);
			if (statusRef.current === "done") go("paused");
			place(statusRef.current !== "playing");
		},
		[go, place],
	);

	// Measure the box.
	useIsoLayoutEffect(() => {
		const view = viewRef.current;
		if (!view) return;
		const read = () => setSize({ width: view.clientWidth, height: view.clientHeight });
		read();
		const observer = new ResizeObserver(read);
		observer.observe(view);
		return () => observer.disconnect();
	}, []);

	// Measure where every word landed, then rebuild the track and stay on the same word.
	const measure = useCallback(() => {
		const text = textRef.current;
		if (!text) return;
		const flipped = settingsRef.current.mirrorY;
		const box = text.getBoundingClientRect();
		const tops: number[] = [];
		const range = document.createRange();
		for (const el of text.querySelectorAll("[data-paragraph]")) {
			const node = el.firstChild;
			if (!node) continue;
			for (const span of wordSpans(node.textContent ?? "")) {
				range.setStart(node, span.start);
				range.setEnd(node, span.end);
				const rect = range.getClientRects()[0] ?? range.getBoundingClientRect();
				tops.push(flipped ? box.bottom - rect.bottom : rect.top - box.top);
			}
		}
		const height = settingsRef.current.fontSize * settingsRef.current.lineHeight;
		const lines = linesFromWordTops(tops, height * 0.5);
		const end = (lines[lines.length - 1]?.top ?? 0) + (lines.length > 0 ? height : 0);
		track.current = buildTrack(lines, tops.length, end);
		word.current = Math.min(word.current, tops.length);
		nudge.current = 0;
		setShownWord(word.current);
		place(statusRef.current !== "playing");
	}, [place]);

	useIsoLayoutEffect(() => {
		measure();
	}, [measure, paragraphs, size, settings.fontSize, settings.lineHeight, settings.margin, settings.marker, settings.mirrorY, settings.stepped]);

	useEffect(() => {
		let live = true;
		document.fonts?.ready.then(() => live && measure());
		return () => {
			live = false;
		};
	}, [measure]);

	useEffect(() => {
		if (status !== "playing") return;
		let frame = 0;
		let before = performance.now();
		let shownAt = 0;
		const tick = (now: number) => {
			const dt = (now - before) / 1000;
			before = now;
			const view = viewRef.current;
			if (view && (userScroll.current.touch || now < userScroll.current.wheelUntil)) {
				if (textRef.current) textRef.current.style.transform = "";
				nudge.current = 0;
				word.current = wordAtOffset(track.current, view.scrollTop);
			} else {
				word.current = advance(word.current, dt, settingsRef.current.wpm, track.current.totalWords);
				nudge.current *= Math.exp(-Math.min(dt, 0.25) / 3);
				place();
			}
			const finished = word.current >= track.current.totalWords;
			if (finished || now - shownAt > 200) {
				shownAt = now;
				setShownWord(word.current);
			}
			if (finished) go("done");
			else frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(frame);
			place(true);
		};
	}, [status, place, go]);

	// Scrolling by hand while paused moves the reading position.
	const onScroll = () => {
		if (statusRef.current === "playing" || statusRef.current === "counting") return;
		const view = viewRef.current;
		if (!view || Math.abs(view.scrollTop - offsetAtWord(track.current, word.current) - nudge.current) < 1.5) return;
		if (settingsRef.current.stepped && track.current.lines.some((l) => Math.abs(l.top - view.scrollTop) < 1.5)) return;
		nudge.current = 0;
		word.current = wordAtOffset(track.current, view.scrollTop);
		setShownWord(word.current);
		if (statusRef.current === "done" && word.current < track.current.totalWords) go("paused");
	};

	/* ---------------------------- playing --------------------------- */

	const start = useCallback(() => {
		if (track.current.totalWords === 0) return;
		const fresh = statusRef.current === "idle" || statusRef.current === "done";
		if (word.current >= track.current.totalWords) jumpTo(0);
		viewRef.current?.focus({ preventScroll: true });
		if (fresh && settingsRef.current.countdown > 0) {
			setCount(settingsRef.current.countdown);
			go("counting");
		} else {
			go("playing");
		}
	}, [go, jumpTo]);

	const toggle = useCallback(() => {
		if (statusRef.current === "playing") go("paused");
		else if (statusRef.current === "counting") go("idle");
		else start();
	}, [go, start]);

	const toStart = useCallback(() => {
		jumpTo(0);
		if (statusRef.current !== "playing") go("idle");
	}, [go, jumpTo]);

	const stepParagraph = useCallback(
		(direction: 1 | -1) => {
			if (starts.length > 0) jumpTo(starts[stepIndex(starts, word.current, direction)]);
		},
		[jumpTo, starts],
	);

	const stepLine = useCallback(
		(direction: 1 | -1) => {
			const firsts = track.current.lines.map((l) => l.firstWord);
			if (firsts.length > 0) jumpTo(firsts[stepIndex(firsts, word.current, direction, 1)]);
		},
		[jumpTo],
	);

	useEffect(() => {
		if (status !== "counting") return;
		const id = window.setTimeout(() => {
			if (count <= 1) go("playing");
			else setCount(count - 1);
		}, 1000);
		return () => window.clearTimeout(id);
	}, [status, count, go]);

	/* ------------------------- screen awake ------------------------- */

	const active = status === "counting" || status === "playing" || status === "paused";
	useEffect(() => {
		if (!active) return;
		const api = (navigator as Navigator & { wakeLock?: { request(type: "screen"): Promise<WakeLockSentinel> } }).wakeLock;
		if (!api) {
			setWake("unsupported");
			return;
		}
		let lock: WakeLockSentinel | null = null;
		let stopped = false;
		const ask = async () => {
			if (stopped || document.visibilityState !== "visible" || (lock && !lock.released)) return;
			try {
				const got = await api.request("screen");
				if (stopped) {
					void got.release();
					return;
				}
				lock = got;
				setWake("on");
			} catch {
				if (!stopped) setWake("refused");
			}
		};
		void ask();
		// The browser drops the lock whenever the tab is hidden.
		document.addEventListener("visibilitychange", ask);
		return () => {
			stopped = true;
			document.removeEventListener("visibilitychange", ask);
			void lock?.release().catch(() => {});
			setWake("off");
		};
	}, [active]);

	/* -------------------------- full screen ------------------------- */

	const enterFull = useCallback(async () => {
		const stage = stageRef.current as LegacyFullscreenElement | null;
		if (!stage) return;
		viewRef.current?.focus({ preventScroll: true });
		try {
			if (stage.requestFullscreen) await stage.requestFullscreen();
			else if (stage.webkitRequestFullscreen) await stage.webkitRequestFullscreen();
			else setExpanded(true);
		} catch {
			setExpanded(true);
		}
	}, []);

	const exitFull = useCallback(() => {
		setExpanded(false);
		const doc = document as LegacyFullscreenDocument;
		if (doc.fullscreenElement) void doc.exitFullscreen().catch(() => {});
		else if (doc.webkitFullscreenElement) doc.webkitExitFullscreen?.();
	}, []);

	useEffect(() => {
		const onChange = () => setNativeFull(fullscreenElement() === stageRef.current && stageRef.current !== null);
		document.addEventListener("fullscreenchange", onChange);
		document.addEventListener("webkitfullscreenchange", onChange);
		return () => {
			document.removeEventListener("fullscreenchange", onChange);
			document.removeEventListener("webkitfullscreenchange", onChange);
		};
	}, []);

	useEffect(() => {
		if (!expanded) return;
		const old = document.documentElement.style.overflow;
		document.documentElement.style.overflow = "hidden";
		return () => {
			document.documentElement.style.overflow = old;
		};
	}, [expanded]);

	// Hide the bar while reading full screen; any pointer movement brings it back.
	useEffect(() => {
		if (!isFull || status !== "playing") return;
		let id = window.setTimeout(() => setBarHidden(true), 2500);
		const wakeUp = (e: PointerEvent) => {
			if (e.pointerType === "touch") return;
			setBarHidden(false);
			window.clearTimeout(id);
			id = window.setTimeout(() => setBarHidden(true), 2500);
		};
		window.addEventListener("pointermove", wakeUp);
		return () => {
			window.clearTimeout(id);
			window.removeEventListener("pointermove", wakeUp);
			setBarHidden(false);
		};
	}, [isFull, status]);

	/* --------------------------- keyboard --------------------------- */

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
			const target = e.target instanceof HTMLElement ? e.target : null;
			if (target?.closest("input, textarea, select, [contenteditable='true'], [role='slider'], [role='tab'], [role='listbox'], [role='dialog']")) return;
			const playing = statusRef.current === "playing" || statusRef.current === "counting";
			const here = stageRef.current?.contains(document.activeElement) ?? false;
			if (!here && !isFull && !playing) return;
			if ((e.key === " " || e.key === "Enter") && target?.closest("button, a")) return;
			switch (e.key) {
				case " ":
					if (!e.repeat) toggle();
					break;
				case "ArrowUp":
					if (playing) setWpm(settingsRef.current.wpm + 5);
					else stepLine(-1);
					break;
				case "ArrowDown":
					if (playing) setWpm(settingsRef.current.wpm - 5);
					else stepLine(1);
					break;
				case "+":
				case "=":
					setWpm(settingsRef.current.wpm + 5);
					break;
				case "-":
					setWpm(settingsRef.current.wpm - 5);
					break;
				case "ArrowLeft":
				case "PageUp":
					stepParagraph(-1);
					break;
				case "ArrowRight":
				case "PageDown":
					stepParagraph(1);
					break;
				case "Home":
					toStart();
					break;
				case "End":
					jumpTo(track.current.totalWords);
					break;
				case "m":
				case "M":
					set({ mirrorX: !settingsRef.current.mirrorX });
					break;
				case "f":
				case "F":
					if (isFull) exitFull();
					else void enterFull();
					break;
				case "Escape":
					if (!expanded) return;
					exitFull();
					break;
				default:
					return;
			}
			e.preventDefault();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [isFull, expanded, toggle, setWpm, stepLine, stepParagraph, toStart, jumpTo, set, enterFull, exitFull]);

	/* ----------------------------- view ----------------------------- */

	const startHere = (full: boolean) => {
		if (full) void enterFull();
		else {
			const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			stageRef.current?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
		}
		if (statusRef.current !== "playing" && statusRef.current !== "counting") start();
	};

	const fitSeconds = parseDuration(fitText);
	const fitWpm = fitSeconds ? wpmForDuration(totalWords, fitSeconds) : null;
	const fitMessage =
		fitText.trim() === ""
			? null
			: fitSeconds === null
				? "Write a length such as 4:30 or 4.5."
				: totalWords === 0
					? "Add a script first."
					: fitWpm !== null && (fitWpm < MIN_WPM || fitWpm > MAX_WPM)
						? `That needs ${Math.round(fitWpm)} words a minute. The prompter runs from ${MIN_WPM} to ${MAX_WPM}, so ${fitWpm > MAX_WPM ? "cut the script" : "slow down with pauses"} instead.`
						: null;

	const contrast = contrastRatio(settings.textColor, settings.backgroundColor);
	const currentParagraph = indexAtWord(starts, shownWord);
	const playing = status === "playing" || status === "counting";
	const flip = `scale(${settings.mirrorX ? -1 : 1}, ${settings.mirrorY ? -1 : 1})`;
	const says =
		totalWords === 0
			? "No script yet."
			: status === "counting"
				? `Starting in ${count}`
				: status === "playing"
					? "Scrolling. Press Space or tap the text to pause."
					: status === "paused"
						? "Paused. Scroll by hand, or press Space to go on."
						: status === "done"
							? "End of script."
							: "Ready.";

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<FileText className="h-4 w-4" aria-hidden="true" />} title="Script" />
						<div className="space-y-2">
							<Label htmlFor="teleprompter-script">Paste or type your script</Label>
							<Textarea
								id="teleprompter-script"
								value={script}
								rows={9}
								onChange={(e) => {
									setScript(e.target.value);
									setCleared(null);
								}}
								placeholder="Paste your script here"
								className="min-h-56"
							/>
							<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-(--color-text-secondary)">
								<span>
									{totalWords} {totalWords === 1 ? "word" : "words"} in {paragraphs.length}{" "}
									{paragraphs.length === 1 ? "paragraph" : "paragraphs"}
								</span>
								<span role="status">
									{saveState === "saved" && "Saved in this browser"}
									{saveState === "blocked" && "Not saved: this browser is blocking storage, so keep your own copy"}
								</span>
							</div>
							<div className="flex flex-wrap gap-2">
								{cleared !== null ? (
									<Button
										type="button"
										size="sm"
										variant="outline"
										onClick={() => {
											setScript(cleared);
											setCleared(null);
										}}
									>
										Undo clear
									</Button>
								) : (
									<Button
										type="button"
										size="sm"
										variant="outline"
										disabled={script === ""}
										onClick={() => {
											setCleared(script);
											setScript("");
											if (statusRef.current !== "idle") go("idle");
										}}
									>
										Clear script
									</Button>
								)}
							</div>
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<Gauge className="h-4 w-4" aria-hidden="true" />} title="Speed" />
						<RangeRow
							label="Words per minute"
							value={settings.wpm}
							display={`${settings.wpm} wpm`}
							min={MIN_WPM}
							max={MAX_WPM}
							step={5}
							onChange={setWpm}
						/>
						<p className="text-sm">
							Reading time: <strong className="tabular-nums">{formatClock(totalSeconds)}</strong>
						</p>
						<div className="flex items-end gap-2">
							<ToolField
								label="Fit to a length (min:sec)"
								placeholder="4:30"
								inputMode="text"
								value={fitText}
								error={fitMessage}
								onChange={(e) => setFitText(e.target.value)}
								className="flex-1"
							/>
							{!fitMessage && (
								<Button
									type="button"
									variant="outline"
									className="mb-1"
									disabled={!fitWpm}
									onClick={() => {
										if (fitWpm) setWpm(fitWpm);
									}}
								>
									Set speed
								</Button>
							)}
						</div>
						<div className="space-y-1.5">
							<p className="text-sm font-medium">Countdown in seconds</p>
							<ToolModeTabs
								ariaLabel="Countdown in seconds"
								value={String(settings.countdown)}
								onChange={(v) => set({ countdown: Number(v) })}
								tabs={COUNTDOWNS.map((n) => ({ value: String(n), label: n === 0 ? "Off" : String(n) }))}
							/>
						</div>
						<div className="flex flex-wrap gap-2">
							<Button type="button" disabled={totalWords === 0} onClick={() => startHere(false)}>
								<Play className="h-4 w-4" aria-hidden="true" />
								Start
							</Button>
							<Button type="button" variant="outline" disabled={totalWords === 0} onClick={() => startHere(true)}>
								<Maximize className="h-4 w-4" aria-hidden="true" />
								Start full screen
							</Button>
						</div>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<div
				ref={stageRef}
				className={cn(
					"flex flex-col overflow-hidden bg-(--color-background-card)",
					isFull ? "h-full w-full" : "rounded-(--radius-container) border border-(--color-border) shadow-(--shadow-low)",
					expanded && "fixed inset-0 z-[1000]",
				)}
			>
				<div
					className={cn("relative overflow-hidden", isFull && "min-h-0 flex-1")}
					style={{ background: settings.backgroundColor, color: settings.textColor, height: isFull ? undefined : STAGE_HEIGHT }}
				>
					<div className="absolute inset-0" style={{ transform: flip }}>
						<div
							ref={viewRef}
							tabIndex={0}
							role="region"
							aria-label="Teleprompter. Space starts and pauses."
							onScroll={onScroll}
							onClick={toggle}
							onTouchStart={() => {
								userScroll.current.touch = true;
							}}
							onTouchEnd={() => {
								userScroll.current.touch = false;
							}}
							onTouchCancel={() => {
								userScroll.current.touch = false;
							}}
							onWheel={() => {
								userScroll.current.wheelUntil = performance.now() + 160;
							}}
							className={cn(
								"h-full w-full cursor-pointer overflow-y-auto overscroll-contain select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
								// Full screen is all prompter, so a ring around it would only distract.
								isFull ? "outline-none" : "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-accent)",
							)}
						>
							<div
								ref={textRef}
								style={{
									paddingTop: padTop,
									paddingBottom: padBottom,
									paddingInline: `${settings.margin}%`,
									willChange: status === "playing" ? "transform" : undefined,
								}}
							>
								{paragraphs.map((p, i) => (
									<div
										key={i}
										data-paragraph=""
										dir="auto"
										style={{
											fontSize: settings.fontSize,
											lineHeight: settings.lineHeight,
											marginTop: p.gap ? "0.6em" : undefined,
										}}
										className="font-semibold break-words"
									>
										{p.text}
									</div>
								))}
								{paragraphs.length === 0 && (
									<div style={{ fontSize: Math.min(28, settings.fontSize) }}>Your script will appear here.</div>
								)}
							</div>
						</div>
						{settings.showMarker && (
							<div
								aria-hidden="true"
								className="pointer-events-none absolute inset-x-0 border-y border-current/40"
								style={{ top: padTop, height: lineHeightPx }}
							>
								<span className="absolute left-0 top-1/2 -translate-y-1/2 border-y-[10px] border-l-[16px] border-y-transparent border-l-current" />
								<span className="absolute right-0 top-1/2 -translate-y-1/2 border-y-[10px] border-r-[16px] border-y-transparent border-r-current" />
							</div>
						)}
						{status === "counting" && (
							<div
								aria-hidden="true"
								className="pointer-events-none absolute inset-0 grid place-items-center text-[min(40vh,12rem)] font-bold tabular-nums"
								style={{ background: `${settings.backgroundColor}cc` }}
							>
								{count}
							</div>
						)}
					</div>
				</div>

				<div className={cn("h-1 bg-(--color-background-muted)", isFull && "hidden")} aria-hidden="true">
					<div className="h-full bg-(--color-accent)" style={{ width: `${totalWords > 0 ? (shownWord / totalWords) * 100 : 0}%` }} />
				</div>
				<div
					className={cn(
						"flex flex-wrap items-center gap-x-3 gap-y-2 p-3",
						isFull && "absolute inset-x-0 bottom-0 bg-(--color-background-card) transition-opacity motion-reduce:transition-none",
						barHidden && "opacity-0 pointer-events-none focus-within:opacity-100 focus-within:pointer-events-auto",
					)}
				>
					<Button type="button" onClick={toggle} disabled={totalWords === 0} className="min-w-24">
						{playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
						{playing ? "Pause" : status === "paused" ? "Resume" : "Start"}
					</Button>
					<Button type="button" variant="outline" size="icon" aria-label="Back to the start" onClick={toStart}>
						<RotateCcw className="h-4 w-4" aria-hidden="true" />
					</Button>
					<div className="flex items-center gap-1">
						<Button type="button" variant="outline" size="icon" aria-label="Slower by 5 words a minute" onClick={() => setWpm(settings.wpm - 5)}>
							<Minus className="h-4 w-4" aria-hidden="true" />
						</Button>
						<span className="min-w-18 text-center text-sm font-semibold tabular-nums">{settings.wpm} wpm</span>
						<Button type="button" variant="outline" size="icon" aria-label="Faster by 5 words a minute" onClick={() => setWpm(settings.wpm + 5)}>
							<Plus className="h-4 w-4" aria-hidden="true" />
						</Button>
					</div>
					<p className="text-sm tabular-nums">
						<strong>{formatClock(secondsLeft)}</strong> left of {formatClock(totalSeconds)}
					</p>
					<Button type="button" variant="outline" className="sm:ml-auto" onClick={() => (isFull ? exitFull() : void enterFull())}>
						{isFull ? <Minimize className="h-4 w-4" aria-hidden="true" /> : <Maximize className="h-4 w-4" aria-hidden="true" />}
						{isFull ? "Exit full screen" : "Full screen"}
					</Button>
					<p className="basis-full text-xs text-(--color-text-secondary)">
						<span role="status">{says}</span>
						{wake === "on" && " The screen will stay awake."}
						{wake === "unsupported" && " This browser cannot keep the screen awake, so turn off your screen timeout."}
						{wake === "refused" && " The browser refused to keep the screen awake (low battery mode does this), so check your screen timeout."}
					</p>
				</div>
			</div>

			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Type className="h-4 w-4" aria-hidden="true" />} title="Text and colours" />
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
							<RangeRow
								label="Font size"
								value={settings.fontSize}
								display={`${settings.fontSize} px`}
								min={LIMITS.fontSize[0]}
								max={LIMITS.fontSize[1]}
								step={2}
								onChange={(fontSize) => set({ fontSize })}
							/>
							<RangeRow
								label="Line height"
								value={settings.lineHeight}
								display={settings.lineHeight.toFixed(1)}
								min={LIMITS.lineHeight[0]}
								max={LIMITS.lineHeight[1]}
								step={0.1}
								onChange={(v) => set({ lineHeight: Math.round(v * 10) / 10 })}
							/>
							<RangeRow
								label="Side margins"
								value={settings.margin}
								display={`${settings.margin}%`}
								min={LIMITS.margin[0]}
								max={LIMITS.margin[1]}
								step={1}
								onChange={(margin) => set({ margin })}
							/>
						</div>
						<div className="space-y-2">
							<p className="text-sm font-medium">Colours</p>
							<div className="flex flex-wrap gap-2">
								{THEMES.map((t) => {
									const chosen = t.text === settings.textColor && t.background === settings.backgroundColor;
									return (
										<button
											key={t.name}
											type="button"
											aria-pressed={chosen}
											onClick={() => set({ textColor: t.text, backgroundColor: t.background })}
											style={{ color: t.text, background: t.background }}
											className={cn(
												"min-h-10 rounded-(--radius-element) border border-(--color-border-emphasized) px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
												chosen && "ring-2 ring-(--color-accent) ring-offset-2 ring-offset-(--color-background-card)",
											)}
										>
											{t.name}
										</button>
									);
								})}
							</div>
							<div className="flex flex-wrap gap-5 pt-1">
								{(
									[
										["teleprompter-text-colour", "Text colour", "textColor"],
										["teleprompter-back-colour", "Background colour", "backgroundColor"],
									] as const
								).map(([id, label, key]) => (
									<div key={id} className="flex items-center gap-2">
										<input
											id={id}
											type="color"
											value={settings[key]}
											onChange={(e) => set({ [key]: e.target.value })}
											className="h-10 w-12 cursor-pointer rounded-(--radius-element) border border-(--color-border-emphasized) bg-transparent p-1"
										/>
										<Label htmlFor={id}>{label}</Label>
									</div>
								))}
							</div>
							{contrast < 4.5 && (
								<p role="alert" className="text-sm text-(--color-text-warning)">
									Contrast is only {contrast.toFixed(1)} to 1. From a few steps back this will be hard to read; aim for 4.5 to 1 or more.
								</p>
							)}
						</div>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<FlipHorizontal2 className="h-4 w-4" aria-hidden="true" />} title="Mirror and reading line" />
						<SwitchRow id="tp-mirror-x" label="Mirror left to right" checked={settings.mirrorX} onChange={(mirrorX) => set({ mirrorX })} />
						<SwitchRow id="tp-mirror-y" label="Flip top to bottom" checked={settings.mirrorY} onChange={(mirrorY) => set({ mirrorY })} />
						<SwitchRow id="tp-marker" label="Show the reading line" checked={settings.showMarker} onChange={(showMarker) => set({ showMarker })} />
						<RangeRow
							label="Reading line position"
							value={settings.marker}
							display={`${settings.marker}% from the top`}
							min={LIMITS.marker[0]}
							max={LIMITS.marker[1]}
							step={1}
							onChange={(marker) => set({ marker })}
						/>
						<SwitchRow id="tp-stepped" label="Move line by line, not smoothly" checked={settings.stepped} onChange={(stepped) => set({ stepped })} />
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			{paragraphs.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle
						icon={<ListOrdered className="h-4 w-4" aria-hidden="true" />}
						title="Jump to a paragraph"
						subtitle={`Each time is when you reach that paragraph at ${settings.wpm} words a minute.`}
					/>
					<ol className="max-h-72 overflow-y-auto divide-y divide-(--color-border)">
						{paragraphs.map((p, i) => (
							<li key={i}>
								<button
									type="button"
									aria-current={i === currentParagraph ? "true" : undefined}
									onClick={() => jumpTo(p.startWord)}
									className={cn(
										"flex w-full min-h-11 items-center gap-3 px-2 py-2 text-left text-sm hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-accent)",
										i === currentParagraph && "font-semibold bg-(--color-background-muted)",
									)}
								>
									<span className="w-12 shrink-0 font-mono text-xs tabular-nums">{formatClock(secondsForWords(p.startWord, settings.wpm))}</span>
									<span className="min-w-0 truncate" dir="auto">
										{p.text}
									</span>
								</button>
							</li>
						))}
					</ol>
				</ToolPanel>
			)}

			<ToolPanel>
				<ToolSectionTitle title="Keys" subtitle="They work while the text is scrolling, in full screen, or after you click the prompter." />
				<dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
					{[
						["Space", "start, pause, resume"],
						["Up / Down", "5 wpm faster or slower; one line when paused"],
						["+ / −", "5 wpm faster or slower at any time"],
						["Left / Right", "previous or next paragraph (also Page Up / Page Down)"],
						["Home / End", "first or last word"],
						["M / F / Esc", "mirror, full screen, leave full screen"],
					].map(([keys, does]) => (
						<div key={keys} className="flex gap-3">
							<dt className="w-28 shrink-0 font-mono text-xs leading-5">{keys}</dt>
							<dd className="text-(--color-text-secondary)">{does}</dd>
						</div>
					))}
				</dl>
			</ToolPanel>
		</ToolShell>
	);
}

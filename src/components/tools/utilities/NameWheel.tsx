"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ListOrdered, Play, Shuffle, Users } from "lucide-react";
import { ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Choice, CopyButton, ErrorText, SwitchRow } from "@/components/tools/shared/small-tool-kit";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { drawSeveral, easeOut, MAX_LIST, MAX_WHEEL, parseNames, planSpin, shuffled, sliceAt, sliceColour, slicePath, withoutEntry } from "@/lib/random/wheel";

type Mode = "wheel" | "several" | "shuffle";
const STORE = "sopkit_name_wheel";
const EXAMPLE = "Aarav\nBeatriz\nChen\nDivya\nElif\nFarid\nGrace\nHiro";
const LISTS: { label: string; text: string }[] = [
	{ label: "Yes or no", text: "Yes\nNo" },
	{ label: "Yes, no, maybe", text: "Yes\nNo\nMaybe" },
	{ label: "Numbers 1 to 10", text: Array.from({ length: 10 }, (_, i) => i + 1).join("\n") },
	{ label: "Example names", text: EXAMPLE },
];
/** Dark and light in turn, each with the text colour that is easy to read on it. */
const COLOURS = [
	["#1d4ed8", "#ffffff"],
	["#fbbf24", "#111111"],
	["#047857", "#ffffff"],
	["#f9a8d4", "#111111"],
	["#6d28d9", "#ffffff"],
	["#7dd3fc", "#111111"],
	["#b91c1c", "#ffffff"],
	["#bef264", "#111111"],
] as const;
const SPEEDS = { quick: 2, normal: 5, long: 9 } as const;
type Speed = keyof typeof SPEEDS;

const Slices = memo(function Slices({ names }: { names: string[] }) {
	const n = names.length;
	if (n === 0) return <circle r="100" fill="var(--color-background-muted)" />;
	const size = Math.min(9, (502 / n) * 0.62);
	const room = Math.floor(68 / (size * 0.56));
	return (
		<>
			{names.map((name, i) => {
				const [fill, ink] = COLOURS[sliceColour(i, n, COLOURS.length)];
				const letters = Array.from(name);
				return (
					<g key={i}>
						<path d={slicePath(i, n, 100)} fill={fill} stroke="#ffffff" strokeWidth={n > 120 ? 0 : 0.5} />
						{n <= 200 && (
							<text x="87" y="0" transform={`rotate(${((i + 0.5) * 360) / n})`} textAnchor="end" dominantBaseline="central" fontSize={size} fontWeight="600" fill={ink}>
								{letters.length > room ? `${letters.slice(0, Math.max(1, room - 1)).join("")}…` : name}
							</text>
						)}
					</g>
				);
			})}
		</>
	);
});

export default function NameWheel() {
	const [raw, setRaw] = useState(EXAMPLE);
	const [mode, setMode] = useState<Mode>("wheel");
	const [speed, setSpeed] = useState<Speed>("normal");
	const [sound, setSound] = useState(true);
	const [removeWinner, setRemoveWinner] = useState(false);
	const [spinning, setSpinning] = useState(false);
	const [winner, setWinner] = useState<{ name: string; index: number } | null>(null);
	const [history, setHistory] = useState<string[]>([]);
	const [count, setCount] = useState("3");
	const [result, setResult] = useState<{ mode: Mode; names: string[] } | null>(null);
	const [error, setError] = useState("");

	const wheelRef = useRef<SVGGElement>(null);
	const rotation = useRef(0);
	const stopSpin = useRef<(() => void) | null>(null);
	const audio = useRef<AudioContext | null>(null);

	const names = useMemo(() => parseNames(raw), [raw]);
	const tooMany = names.length > MAX_WHEEL;
	const onWheel = useMemo(() => (tooMany ? [] : names), [names, tooMany]);

	// The list stays on this device, so a class list is there next time.
	useEffect(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as { list?: unknown; sound?: unknown; speed?: unknown; remove?: unknown } | null;
			if (typeof saved?.list === "string") setRaw(saved.list);
			if (typeof saved?.sound === "boolean") setSound(saved.sound);
			if (typeof saved?.remove === "boolean") setRemoveWinner(saved.remove);
			if (typeof saved?.speed === "string" && saved.speed in SPEEDS) setSpeed(saved.speed as Speed);
		} catch {
			// Storage blocked or unreadable: start with the example.
		}
		return () => {
			stopSpin.current?.();
			void audio.current?.close().catch(() => {});
			audio.current = null;
		};
	}, []);
	const save = (next: Partial<{ list: string; sound: boolean; speed: Speed; remove: boolean }>) => {
		try {
			localStorage.setItem(STORE, JSON.stringify({ list: raw, sound, speed, remove: removeWinner, ...next }));
		} catch {
			// The list still works for this visit.
		}
	};
	const changeList = (text: string) => {
		setRaw(text);
		setWinner(null);
		setError("");
		save({ list: text });
	};

	const note = useCallback((hertz: number, length: number, level: number, delay = 0) => {
		const ctx = audio.current;
		if (!ctx || ctx.state !== "running") return;
		const tone = ctx.createOscillator();
		const gain = ctx.createGain();
		const at = ctx.currentTime + delay;
		tone.frequency.value = hertz;
		gain.gain.setValueAtTime(level, at);
		gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
		tone.connect(gain).connect(ctx.destination);
		tone.start(at);
		tone.stop(at + length);
	}, []);

	const spin = () => {
		if (spinning) return;
		let list = names;
		// With "remove each winner" on, the last winner leaves when the next spin starts, so it can be read until then.
		if (removeWinner && winner && list[winner.index] === winner.name && list.length > 1) {
			const text = withoutEntry(raw, winner.index);
			list = parseNames(text);
			setRaw(text);
			save({ list: text });
		}
		if (list.length < 2) {
			setError(list.length === 0 ? "Enter at least two names, one per line." : `Only ${list[0]} is left. Add another name to spin.`);
			return;
		}
		if (list.length > MAX_WHEEL) return;
		setError("");
		setWinner(null);
		if (sound) {
			try {
				audio.current ??= new AudioContext();
				void audio.current.resume();
			} catch {
				audio.current = null;
			}
		}
		const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const seconds = still ? 0 : SPEEDS[speed];
		const from = rotation.current % 360;
		const plan = planSpin(list.length, from, Math.max(2, seconds + 1));
		const turn = (degrees: number) => {
			rotation.current = degrees;
			if (wheelRef.current) wheelRef.current.style.transform = `rotate(${degrees}deg)`;
		};
		let frame = 0;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const stop = () => {
			cancelAnimationFrame(frame);
			clearTimeout(timer);
			stopSpin.current = null;
		};
		const finish = () => {
			if (!stopSpin.current) return;
			stop();
			turn(plan.rotation);
			setSpinning(false);
			const name = list[plan.winner];
			setWinner({ name, index: plan.winner });
			setHistory((h) => [...h, name]);
			if (sound) [523, 659, 784].forEach((hertz, i) => note(hertz, 0.45, 0.16, i * 0.12));
		};
		stopSpin.current = stop;
		if (seconds === 0) {
			finish();
			return;
		}
		setSpinning(true);
		const began = performance.now();
		let slice = sliceAt(from, list.length);
		let lastClick = 0;
		const draw = (time: number) => {
			const t = (time - began) / (seconds * 1000);
			if (t >= 1) {
				finish();
				return;
			}
			turn(from + (plan.rotation - from) * easeOut(t));
			const at = sliceAt(rotation.current, list.length);
			if (at !== slice && time - lastClick > 45) {
				if (sound) note(1400, 0.025, 0.06);
				lastClick = time;
			}
			slice = at;
			frame = requestAnimationFrame(draw);
		};
		frame = requestAnimationFrame(draw);
		// Frames stop in a background tab; the spin still ends on time.
		timer = setTimeout(finish, seconds * 1000 + 100);
	};

	const removeNow = () => {
		if (!winner) return;
		changeList(withoutEntry(raw, winner.index));
	};
	const drawList = () => {
		const drawn = mode === "shuffle" ? (names.length === 0 || names.length > MAX_LIST ? drawSeveral(names, "1") : { drawn: shuffled(names) }) : drawSeveral(names, count);
		if ("error" in drawn) {
			setError(drawn.error);
			setResult(null);
			return;
		}
		setError("");
		setResult({ mode, names: drawn.drawn });
	};

	const repeated = [...new Set(names.filter((name, i) => names.indexOf(name) !== i))];
	const shownResult = result?.mode === mode ? result.names : null;

	return (
		<ToolShell>
			<ToolModeTabs
				ariaLabel="What to do with the list"
				value={mode}
				onValueChange={(v) => {
					if (spinning) return;
					setMode(v as Mode);
					setError("");
				}}
				tabs={[
					{ value: "wheel", label: "Spin the wheel" },
					{ value: "several", label: "Draw several" },
					{ value: "shuffle", label: "Shuffle list" },
				]}
			/>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						{mode === "wheel" ? (
							<>
								<div className="relative mx-auto w-full max-w-md">
									<button
										type="button"
										onClick={spin}
										disabled={spinning || tooMany}
										tabIndex={-1}
										aria-hidden="true"
										aria-label="Spin the wheel"
										className="block w-full cursor-pointer rounded-(--radius-full) disabled:cursor-default"
									>
										<svg viewBox="-104 -104 208 208" className="block w-full overflow-hidden" focusable="false">
											<g ref={wheelRef}>
												<Slices names={onWheel} />
											</g>
											<circle r="100" fill="none" stroke="var(--color-border-emphasized)" strokeWidth="1.5" />
											<circle r="12" fill="var(--color-background-card)" stroke="var(--color-border-emphasized)" strokeWidth="1" />
											<path d="M 90 0 L 104 -7 L 104 7 Z" fill="var(--color-text-primary)" stroke="var(--color-background-card)" strokeWidth="1.5" />
										</svg>
									</button>
								</div>
								<div role="status" className="min-h-16 text-center">
									{winner ? (
										<>
											<p className="text-sm text-(--color-text-secondary)">The wheel stopped on</p>
											<p className="text-3xl font-bold [overflow-wrap:anywhere]">{winner.name}</p>
										</>
									) : (
										<p className="pt-4 text-sm text-(--color-text-secondary)">{spinning ? "Spinning" : tooMany ? "" : `${names.length} on the wheel, each with an equal chance`}</p>
									)}
								</div>
								{tooMany && <ErrorText>{`The wheel holds up to ${MAX_WHEEL} names and you entered ${names.length.toLocaleString("en-US")}. Use Draw several for a list this long.`}</ErrorText>}
								{error && <ErrorText>{error}</ErrorText>}
								<div className="flex flex-wrap gap-3">
									<Button type="button" size="lg" className="min-h-12 flex-1 basis-40" onClick={spin} disabled={spinning || tooMany}>
										<Play className="h-4 w-4" aria-hidden="true" />
										{history.length > 0 ? "Spin again" : "Spin"}
									</Button>
									{winner && !removeWinner && names[winner.index] === winner.name && (
										<Button type="button" variant="outline" size="lg" className="min-h-12 flex-1 basis-40" onClick={removeNow}>
											Remove from the wheel
										</Button>
									)}
								</div>
							</>
						) : (
							<>
								<ToolSectionTitle
									icon={mode === "several" ? <ListOrdered className="h-4 w-4" aria-hidden="true" /> : <Shuffle className="h-4 w-4" aria-hidden="true" />}
									title={mode === "several" ? "Draw several names at once" : "Put the list in random order"}
								/>
								{mode === "several" && <ToolField label="How many to draw" type="number" min="1" step="1" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} hint="Nobody is drawn twice, unless a name is on the list twice." />}
								{error && <ErrorText>{error}</ErrorText>}
								<div className="flex flex-wrap gap-3">
									<Button type="button" size="lg" className="min-h-12 flex-1" onClick={drawList}>
										<Shuffle className="h-4 w-4" aria-hidden="true" />
										{mode === "several" ? "Draw names" : "Shuffle"}
									</Button>
									<CopyButton text={shownResult ? shownResult.join("\n") : ""} what="the result" />
								</div>
								<div role="status">
									{shownResult ? (
										<ol className="max-h-96 list-decimal space-y-1 overflow-y-auto pl-10 text-base marker:text-(--color-text-secondary)">
											{shownResult.map((name, i) => (
												<li key={i} className="[overflow-wrap:anywhere]">
													{name}
												</li>
											))}
										</ol>
									) : (
										<p className="text-sm text-(--color-text-secondary)">The result appears here, numbered in the order drawn.</p>
									)}
								</div>
							</>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<div className="flex items-start justify-between gap-3">
							<ToolSectionTitle icon={<Users className="h-4 w-4" aria-hidden="true" />} title="Names" subtitle="One per line. Kept in this browser only." />
							<Button type="button" variant="outline" size="sm" className="shrink-0" onClick={() => changeList("")} disabled={!raw || spinning}>
								Clear
							</Button>
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="wheel-names">Names ({names.length.toLocaleString("en-US")})</Label>
							<Textarea id="wheel-names" rows={9} value={raw} spellCheck={false} disabled={spinning} onChange={(e) => changeList(e.target.value)} />
							{repeated.length > 0 && (
								<p className="text-xs text-(--color-text-secondary)">
									On the list more than once, so more likely: {repeated.slice(0, 4).join(", ")}
									{repeated.length > 4 ? " and others" : ""}.
								</p>
							)}
						</div>
						<div className="flex flex-wrap gap-2" role="group" aria-label="Ready-made lists">
							{LISTS.map((list) => (
								<Button key={list.label} type="button" variant="outline" size="sm" disabled={spinning} onClick={() => changeList(list.text)}>
									{list.label}
								</Button>
							))}
						</div>
					</ToolPanel>
					{mode === "wheel" && (
						<ToolPanel>
							<ToolSectionTitle title="Spin settings" />
							<Choice
								id="wheel-speed"
								label="Length of a spin"
								value={speed}
								onChange={(v) => {
									setSpeed(v);
									save({ speed: v });
								}}
								options={[
									{ value: "quick", label: "Short, 2 seconds" },
									{ value: "normal", label: "Normal, 5 seconds" },
									{ value: "long", label: "Long, 9 seconds" },
								]}
							/>
							<SwitchRow
								id="wheel-remove"
								label="Take winners off the wheel"
								hint="Each winner leaves when you spin again, so nobody wins twice."
								checked={removeWinner}
								onChange={(on) => {
									setRemoveWinner(on);
									save({ remove: on });
								}}
							/>
							<SwitchRow
								id="wheel-sound"
								label="Sound"
								checked={sound}
								onChange={(on) => {
									setSound(on);
									save({ sound: on });
								}}
							/>
						</ToolPanel>
					)}
					{mode === "wheel" && history.length > 0 && (
						<ToolPanel>
							<div className="flex flex-wrap items-start justify-between gap-3">
								<ToolSectionTitle title="Results of this visit" />
								<div className="flex gap-2">
									<CopyButton text={history.join("\n")} what="the results" />
									<Button type="button" variant="outline" size="sm" onClick={() => setHistory([])}>
										Clear results
									</Button>
								</div>
							</div>
							<ol className="max-h-60 list-decimal space-y-1 overflow-y-auto pl-9 text-sm marker:text-(--color-text-secondary)">
								{history.map((name, i) => (
									<li key={i} className="[overflow-wrap:anywhere]">
										{name}
									</li>
								))}
							</ol>
						</ToolPanel>
					)}
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

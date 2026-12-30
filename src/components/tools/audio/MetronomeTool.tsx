"use client";

import { Download, Minus, Play, Plus, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DS, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { encodeWavPcm16 } from "@/lib/audio/joiner-utils";
import { BPM_MAX, BPM_MIN, ClickClock, type ClickKind, type Rhythm, clampBpm, clickSamples, renderClicks, tapTempo } from "@/lib/audio/metronome";
import { cn } from "@/lib/utils";

interface Engine {
	context: AudioContext;
	gain: GainNode;
	clock: ClickClock;
	timer: ReturnType<typeof setInterval>;
	frame: number;
	sources: Set<AudioBufferSourceNode>;
	schedule: () => void;
}

const CHECK_MS = 25;
/** Clicks are booked this far ahead, so a busy page cannot make one late. */
const AHEAD = 0.3;
/** Browsers slow the timers of a hidden tab to about one a second. */
const AHEAD_HIDDEN = 2.5;
const DIVISIONS = [
	{ value: "1", label: "Beats only" },
	{ value: "2", label: "2 per beat (eighths)" },
	{ value: "3", label: "3 per beat (triplets)" },
	{ value: "4", label: "4 per beat (sixteenths)" },
];
const WAV_LENGTHS = ["30", "60", "120", "300"];

export default function MetronomeTool() {
	const [bpmText, setBpmText] = useState("100");
	const [bpm, setBpm] = useState(100);
	const [beats, setBeats] = useState(4);
	const [division, setDivision] = useState(1);
	const [accent, setAccent] = useState(true);
	const [volume, setVolume] = useState(70);
	const [playing, setPlaying] = useState(false);
	const [beatNow, setBeatNow] = useState(-1);
	const [tapCount, setTapCount] = useState(0);
	const [wavSeconds, setWavSeconds] = useState("60");
	const [error, setError] = useState("");

	const engine = useRef<Engine | null>(null);
	const taps = useRef<number[]>([]);
	const rhythm: Rhythm = { bpm, beats, division, accent };
	const latest = useRef({ rhythm, volume });
	latest.current = { rhythm, volume };

	const stop = useCallback(() => {
		const running = engine.current;
		engine.current = null;
		if (running) {
			clearInterval(running.timer);
			cancelAnimationFrame(running.frame);
			for (const source of running.sources) source.stop();
			document.removeEventListener("visibilitychange", running.schedule);
			void running.context.close();
		}
		setPlaying(false);
		setBeatNow(-1);
	}, []);

	useEffect(() => stop, [stop]);

	// While playing, a new setting takes effect at the next click that is not yet scheduled.
	useEffect(() => {
		engine.current?.clock.change({ bpm, beats, division, accent });
	}, [bpm, beats, division, accent]);

	useEffect(() => {
		const running = engine.current;
		running?.gain.gain.setTargetAtTime(volume / 100, running.context.currentTime, 0.01);
	}, [volume]);

	const start = async () => {
		setError("");
		stop();
		try {
			const context = new AudioContext();
			await context.resume();
			const gain = context.createGain();
			gain.gain.value = latest.current.volume / 100;
			gain.connect(context.destination);
			const buffers = {} as Record<ClickKind, AudioBuffer>;
			for (const kind of ["accent", "beat", "sub"] as const) {
				const samples = clickSamples(kind, context.sampleRate);
				buffers[kind] = context.createBuffer(1, samples.length, context.sampleRate);
				buffers[kind].copyToChannel(samples, 0);
			}
			const clock = new ClickClock(context.currentTime + 0.1, latest.current.rhythm);
			const sources = new Set<AudioBufferSourceNode>();
			const due: { time: number; beat: number }[] = [];
			const schedule = () => {
				const until = context.currentTime + (document.hidden ? AHEAD_HIDDEN : AHEAD);
				for (const click of clock.take(until)) {
					// After a long freeze, missed clicks are dropped rather than played in a burst.
					if (click.time < context.currentTime) continue;
					const source = context.createBufferSource();
					source.buffer = buffers[click.kind];
					source.connect(gain);
					source.onended = () => sources.delete(source);
					source.start(click.time);
					sources.add(source);
					if (click.kind !== "sub") due.push({ time: click.time, beat: click.beat });
				}
			};
			const running: Engine = { context, gain, clock, sources, schedule, frame: 0, timer: setInterval(schedule, CHECK_MS) };
			engine.current = running;
			// Book the longer stretch at once when the tab is hidden, before its timers slow down.
			document.addEventListener("visibilitychange", schedule);
			schedule();
			const show = () => {
				running.frame = requestAnimationFrame(show);
				const heard = context.currentTime - (context.outputLatency || 0);
				let beat: number | null = null;
				while (due.length && due[0].time <= heard) beat = due.shift()?.beat ?? null;
				if (beat !== null) setBeatNow(beat);
			};
			show();
			setPlaying(true);
		} catch {
			stop();
			setError("The browser could not start the sound. Check that this tab is not muted, then press Start again.");
		}
	};

	const chooseBpm = (value: number) => {
		const next = clampBpm(value);
		setBpm(next);
		setBpmText(String(next));
	};

	const typeBpm = (text: string) => {
		setBpmText(text);
		const value = Number(text);
		if (text.trim() && value >= BPM_MIN && value <= BPM_MAX) setBpm(Math.round(value));
	};
	const typed = Number(bpmText);
	const badBpm = !bpmText.trim() || !(typed >= BPM_MIN && typed <= BPM_MAX);

	const tap = () => {
		const result = tapTempo(taps.current, performance.now());
		taps.current = result.taps;
		setTapCount(result.taps.length);
		if (result.bpm !== null) chooseBpm(result.bpm);
	};

	const saveWav = () => {
		const rate = 44100;
		const samples = renderClicks(rhythm, Number(wavSeconds), rate, volume / 100);
		const url = URL.createObjectURL(encodeWavPcm16([samples], rate));
		const link = document.createElement("a");
		link.href = url;
		link.download = `metronome-${bpm}-bpm.wav`;
		document.body.append(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 10_000);
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle title="Metronome" />
						<div className="flex items-center justify-center gap-4">
							<Button type="button" variant="outline" size="icon" aria-label="1 BPM slower" onClick={() => chooseBpm(bpm - 1)}>
								<Minus aria-hidden="true" className="h-4 w-4" />
							</Button>
							<p className="min-w-36 text-center">
								<span data-testid="bpm" className="block text-7xl font-bold leading-none tabular-nums text-(--color-text-primary)">
									{bpm}
								</span>
								<span className="text-sm text-(--color-text-secondary)">beats per minute</span>
							</p>
							<Button type="button" variant="outline" size="icon" aria-label="1 BPM faster" onClick={() => chooseBpm(bpm + 1)}>
								<Plus aria-hidden="true" className="h-4 w-4" />
							</Button>
						</div>
						<Slider aria-label="Tempo in beats per minute" min={BPM_MIN} max={BPM_MAX} step={1} value={[bpm]} onValueChange={([value]) => chooseBpm(value)} />

						<div role="img" aria-label={`${beats} beats per bar`} className="flex flex-wrap justify-center gap-2">
							{Array.from({ length: beats }, (_, index) => (
								<span
									// Beats are positions in the bar.
									key={`beat-${index + 1}`}
									data-active={beatNow === index}
									className={cn(
										"flex h-9 w-9 items-center justify-center border text-sm font-semibold",
										DS.radius.full,
										beatNow === index
											? "border-(--color-accent) bg-(--color-accent) text-(--color-on-accent)"
											: "border-(--color-border-emphasized) text-(--color-text-secondary)",
										index === 0 && accent && "border-2",
									)}
								>
									{index + 1}
								</span>
							))}
						</div>

						<div className="grid grid-cols-2 gap-3">
							<Button type="button" size="lg" onClick={() => (playing ? stop() : void start())}>
								{playing ? <Square aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
								{playing ? "Stop" : "Start"}
							</Button>
							<Button type="button" size="lg" variant="outline" onClick={tap}>
								Tap tempo
							</Button>
						</div>
						<p aria-live="polite" className="min-h-5 text-center text-xs text-(--color-text-secondary)">
							{tapCount === 1 ? "Keep tapping in time" : tapCount > 1 ? `${tapCount} taps: ${bpm} BPM` : ""}
						</p>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Settings" />
						<ToolField
							label="Tempo (BPM)"
							type="number"
							inputMode="numeric"
							min={BPM_MIN}
							max={BPM_MAX}
							value={bpmText}
							onChange={(event) => typeBpm(event.target.value)}
							error={badBpm ? `Enter ${BPM_MIN} to ${BPM_MAX}. Still using ${bpm}.` : undefined}
						/>
						<ToolField label="Beats per bar" htmlFor="beats">
							<Select value={String(beats)} onValueChange={(value) => setBeats(Number(value))}>
								<SelectTrigger id="beats" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{Array.from({ length: 12 }, (_, index) => (
										<SelectItem key={index + 1} value={String(index + 1)}>
											{index + 1}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
						<ToolField label="Clicks per beat" htmlFor="division">
							<Select value={String(division)} onValueChange={(value) => setDivision(Number(value))}>
								<SelectTrigger id="division" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{DIVISIONS.map((item) => (
										<SelectItem key={item.value} value={item.value}>
											{item.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
						<div className="flex items-center justify-between gap-3">
							<Label htmlFor="accent">Higher click on beat 1</Label>
							<Switch id="accent" checked={accent} onCheckedChange={setAccent} />
						</div>
						<div className="space-y-2">
							<p className="text-sm font-medium text-(--color-text-primary)">Volume: {volume}%</p>
							<Slider aria-label="Volume" min={0} max={100} step={1} value={[volume]} onValueChange={([value]) => setVolume(value)} />
						</div>
					</ToolPanel>
					<ToolPanel>
						<ToolSectionTitle title="Click track" subtitle="Save the current tempo and beat as a WAV file for a recording or a rehearsal." />
						<ToolField label="Length" htmlFor="wav-length">
							<Select value={wavSeconds} onValueChange={setWavSeconds}>
								<SelectTrigger id="wav-length" className="w-full">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{WAV_LENGTHS.map((value) => (
										<SelectItem key={value} value={value}>
											{Number(value) < 60 ? `${value} seconds` : `${Number(value) / 60} ${value === "60" ? "minute" : "minutes"}`}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</ToolField>
						<Button type="button" variant="outline" onClick={saveWav}>
							<Download aria-hidden="true" className="h-4 w-4" />
							Save WAV
						</Button>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

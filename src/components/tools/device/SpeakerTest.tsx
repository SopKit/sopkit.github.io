"use client";

import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowLeftRight, CheckCircle2, Headphones, Play, Square, Volume2, VolumeX } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolModeTabs,
	ToolField,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { formatDbfs, measureBlock, meterFraction, toDbfs } from "@/lib/device/mic-levels";
import { type SpeakerPlan, type SpeakerSound, type SpeakerVoice, playPlan } from "@/lib/device/speaker-graph";
import {
	type Heard,
	LEVEL_DEFAULT_DB,
	LEVEL_MAX_DB,
	LEVEL_MIN_DB,
	MIN_HZ,
	TONE_PRESETS,
	clampLevelDb,
	dbToGain,
	diagnoseChannels,
	formatHz,
	highestTone,
	panSweepAt,
	parseFrequency,
	sweepFrequencyAt,
} from "@/lib/device/speaker-tones";
import { cn } from "@/lib/utils";

type Mode = "channels" | "phase" | "frequency";
type Side = "left" | "both" | "right";
type ChannelSound = "beeps" | "tone" | "noise";

/** What is playing now. The id marks the button that started it. */
interface Playing {
	id: string;
	label: string;
	left: boolean;
	right: boolean;
	sweep?: { from: number; to: number; seconds: number };
	panSeconds?: number;
	/** Chimes pause between strokes, so their level is held for one cycle. */
	chimes?: boolean;
}

interface Rig {
	context: AudioContext;
	level: GainNode;
	analysers: [AnalyserNode, AnalyserNode];
}

type SinkContext = AudioContext & { setSinkId?: (id: string) => Promise<void> };

interface OutputInfo {
	sampleRate: number;
	channels: number;
}

const SYSTEM_OUTPUT = "system-default";
const PAN_SECONDS = 10;
const SWEEP_SECONDS = 20;
const START_DELAY = 0.02;

const SIDES: { side: Side; label: string; key: string }[] = [
	{ side: "left", label: "Left", key: "L" },
	{ side: "both", label: "Both", key: "B" },
	{ side: "right", label: "Right", key: "R" },
];

const GAINS: Record<Side, { left: number; right: number }> = {
	left: { left: 1, right: 0 },
	both: { left: 1, right: 1 },
	right: { left: 0, right: 1 },
};

const SIDE_TEXT: Record<Side, string> = { left: "left channel only", both: "both channels", right: "right channel only" };

const HEARD_OPTIONS: { value: Heard; label: string }[] = [
	{ value: "left", label: "On the left" },
	{ value: "right", label: "On the right" },
	{ value: "both", label: "On both sides" },
	{ value: "none", label: "Nothing" },
];

const isPlainKeyTarget = (target: EventTarget | null) =>
	!(target instanceof HTMLElement && target.closest("input, textarea, select, [role='combobox'], [role='listbox'], [role='slider'], [contenteditable]"));

export default function SpeakerTest() {
	const [mode, setMode] = useState<Mode>("channels");
	const [sound, setSound] = useState<ChannelSound>("beeps");
	const [levelDb, setLevelDb] = useState(LEVEL_DEFAULT_DB);
	const [playing, setPlaying] = useState<Playing | null>(null);
	const [meter, setMeter] = useState<[number, number]>([Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY]);
	const [sweepHz, setSweepHz] = useState<number | null>(null);
	const [marks, setMarks] = useState<number[]>([]);
	const [pan, setPan] = useState<number | null>(null);
	const [toneSide, setToneSide] = useState<Side>("both");
	const [customHz, setCustomHz] = useState("440");
	const [customError, setCustomError] = useState("");
	const [heard, setHeard] = useState<{ left: Heard | ""; right: Heard | "" }>({ left: "", right: "" });
	const [error, setError] = useState("");
	const [output, setOutput] = useState<OutputInfo | null>(null);
	const [sinkSupport, setSinkSupport] = useState<"unknown" | "yes" | "no">("unknown");
	const [outputs, setOutputs] = useState<MediaDeviceInfo[]>([]);
	const [sinkId, setSinkId] = useState(SYSTEM_OUTPUT);
	const [sinkMessage, setSinkMessage] = useState("");

	const rigRef = useRef<Rig | null>(null);
	const voiceRef = useRef<SpeakerVoice | null>(null);
	const playingRef = useRef<Playing | null>(null);
	const frameRef = useRef(0);
	const alive = useRef(true);

	const maxHz = highestTone(output?.sampleRate ?? 48000);

	const getRig = useCallback(async (): Promise<Rig> => {
		let rig = rigRef.current;
		if (!rig || rig.context.state === "closed") {
			// Safari on iPhone: play even though the ring switch is on silent.
			const audioSession = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
			if (audioSession) audioSession.type = "playback";
			const context = new AudioContext();
			const level = context.createGain();
			level.channelCount = 2;
			level.channelCountMode = "explicit";
			level.gain.value = dbToGain(clampLevelDb(levelDb));
			level.connect(context.destination);
			// The bars read the finished signal, channel by channel, not the state of the buttons.
			const splitter = context.createChannelSplitter(2);
			level.connect(splitter);
			const analysers = [0, 1].map((channel) => {
				const analyser = context.createAnalyser();
				analyser.fftSize = 2048;
				splitter.connect(analyser, channel);
				return analyser;
			}) as [AnalyserNode, AnalyserNode];
			rig = { context, level, analysers };
			rigRef.current = rig;
			if (sinkId !== SYSTEM_OUTPUT) await (context as SinkContext).setSinkId?.(sinkId);
		}
		if (rig.context.state !== "running") await rig.context.resume();
		setOutput({ sampleRate: rig.context.sampleRate, channels: rig.context.destination.maxChannelCount });
		return rig;
	}, [levelDb, sinkId]);

	const setNow = useCallback((next: Playing | null) => {
		playingRef.current = next;
		setPlaying(next);
		if (!next) {
			setPan(null);
			setMeter([Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY]);
		}
	}, []);

	const stop = useCallback(() => {
		const rig = rigRef.current;
		if (voiceRef.current && rig) voiceRef.current.stop(rig.context.currentTime);
		voiceRef.current = null;
		cancelAnimationFrame(frameRef.current);
		setNow(null);
	}, [setNow]);

	const watch = useCallback((rig: Rig, voice: SpeakerVoice) => {
		cancelAnimationFrame(frameRef.current);
		const samples = new Float32Array(2048);
		let shownAt = 0;
		const held: [number, number] = [0, 0];
		const holdUntil: [number, number] = [0, 0];
		const shown: [number, number] = [0, 0];
		const tick = (now: number) => {
			if (voiceRef.current !== voice) return;
			rig.analysers.forEach((analyser, channel) => {
				analyser.getFloatTimeDomainData(samples);
				held[channel] = Math.max(held[channel], measureBlock(samples).peak);
			});
			if (now - shownAt >= 100) {
				shownAt = now;
				for (const channel of [0, 1]) {
					if (held[channel] >= shown[channel] || now >= holdUntil[channel]) {
						shown[channel] = held[channel];
						holdUntil[channel] = now + (playingRef.current?.chimes ? 1500 : 0);
					}
					held[channel] = 0;
				}
				setMeter([toDbfs(shown[0]), toDbfs(shown[1])]);
				const elapsed = Math.max(0, rig.context.currentTime - voice.startedAt);
				const current = playingRef.current;
				if (current?.sweep) setSweepHz(sweepFrequencyAt(elapsed, current.sweep.from, current.sweep.to, current.sweep.seconds));
				if (current?.panSeconds) setPan(panSweepAt(elapsed, current.panSeconds));
			}
			frameRef.current = requestAnimationFrame(tick);
		};
		frameRef.current = requestAnimationFrame(tick);
	}, []);

	const start = useCallback(
		async (now: Playing, plan: SpeakerPlan) => {
			setError("");
			try {
				const rig = await getRig();
				if (!alive.current) return;
				const at = rig.context.currentTime + START_DELAY;
				voiceRef.current?.stop(rig.context.currentTime);
				const voice = playPlan(rig.context, rig.level, plan, at);
				voiceRef.current = voice;
				voice.onEnded(() => {
					if (voiceRef.current !== voice) return;
					voiceRef.current = null;
					cancelAnimationFrame(frameRef.current);
					if (alive.current) setNow(null);
				});
				setNow(now);
				watch(rig, voice);
			} catch {
				voiceRef.current = null;
				setNow(null);
				setError("The browser could not open the audio output. Check that an output device is connected, then press the button again.");
			}
		},
		[getRig, setNow, watch],
	);

	const channelSound = useCallback(
		(side: Side): SpeakerSound => {
			if (sound === "tone") return { kind: "tone", hz: 440 };
			if (sound === "noise") return { kind: "noise" };
			return { kind: "beeps", count: side === "left" ? 1 : side === "right" ? 2 : 3 };
		},
		[sound],
	);

	const playSide = useCallback(
		(side: Side) => {
			const id = `side-${side}`;
			if (playingRef.current?.id === id) return stop();
			void start(
				{ id, label: `Playing ${SIDE_TEXT[side]}`, left: side !== "right", right: side !== "left", chimes: sound === "beeps" },
				{ sound: channelSound(side), route: GAINS[side] },
			);
		},
		[channelSound, sound, start, stop],
	);

	const playPan = () => {
		if (playingRef.current?.id === "pan") return stop();
		void start(
			{ id: "pan", label: "Moving from left to right and back", left: true, right: true, panSeconds: PAN_SECONDS },
			{ sound: { kind: "noise" }, route: { panSeconds: PAN_SECONDS } },
		);
	};

	const playPhase = (inverted: boolean) => {
		const id = inverted ? "phase-inverted" : "phase-normal";
		const current = playingRef.current;
		if (current?.id === id) return stop();
		const next: Playing = {
			id,
			label: inverted ? "Playing both channels, right one inverted" : "Playing both channels in phase",
			left: true,
			right: true,
		};
		// Same noise, only the sign of the right channel turns over, so the two are easy to compare.
		if (current?.id.startsWith("phase-") && voiceRef.current && rigRef.current) {
			voiceRef.current.setRoute(1, inverted ? -1 : 1, rigRef.current.context.currentTime);
			setNow(next);
			return;
		}
		void start(next, { sound: { kind: "noise" }, route: { left: 1, right: inverted ? -1 : 1 } });
	};

	const playTone = (hz: number, id: string) => {
		if (playingRef.current?.id === id) return stop();
		void start(
			{ id, label: `Playing ${hz % 100 === 0 ? formatHz(hz) : `${hz} Hz`}, ${SIDE_TEXT[toneSide]}`, left: toneSide !== "right", right: toneSide !== "left" },
			{ sound: { kind: "tone", hz }, route: GAINS[toneSide] },
		);
	};

	const playCustom = () => {
		const parsed = parseFrequency(customHz, maxHz);
		if (parsed.ok === false) {
			setCustomError(parsed.error);
			return;
		}
		setCustomError("");
		playTone(parsed.hz, "tone-custom");
	};

	const playSweep = async () => {
		if (playingRef.current?.id === "sweep") return stop();
		// The real sample rate is only known once the output is open; start() reports a failure.
		const to = await getRig().then((rig) => highestTone(rig.context.sampleRate), () => maxHz);
		const sweep = { from: MIN_HZ, to, seconds: SWEEP_SECONDS };
		setMarks([]);
		setSweepHz(MIN_HZ);
		void start(
			{ id: "sweep", label: `Frequency sweep, ${SIDE_TEXT[toneSide]}`, left: toneSide !== "right", right: toneSide !== "left", sweep },
			{ sound: { kind: "sweep", ...sweep }, route: GAINS[toneSide] },
		);
	};

	const changeMode = (next: string) => {
		if (next === mode) return;
		stop();
		setMode(next as Mode);
	};

	const changeLevel = (next: number) => {
		const db = clampLevelDb(next);
		setLevelDb(db);
		const rig = rigRef.current;
		if (rig) rig.level.gain.setTargetAtTime(dbToGain(db), rig.context.currentTime, 0.02);
	};

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (event.key === "Escape" && playingRef.current) {
			stop();
			return;
		}
		if (mode !== "channels" || event.repeat || !isPlainKeyTarget(event.target)) return;
		const match = SIDES.find((entry) => entry.key.toLowerCase() === event.key.toLowerCase());
		if (match) {
			event.preventDefault();
			playSide(match.side);
		}
	};

	const listOutputs = useCallback(async () => {
		const all = await navigator.mediaDevices.enumerateDevices();
		// Chromium also lists "default", which is what the first entry of the picker already means.
		const found = all.filter((device) => device.kind === "audiooutput" && device.label && device.deviceId && device.deviceId !== "default");
		if (alive.current) setOutputs(found);
		return found.length;
	}, []);

	const askForOutputs = async () => {
		setSinkMessage("");
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			for (const track of stream.getTracks()) track.stop();
			if ((await listOutputs()) === 0) setSinkMessage("The browser lists no other output. Sound goes to the system default.");
		} catch {
			setSinkMessage("Without that permission the browser keeps the device names hidden. Change the output in the sound settings of your system instead.");
		}
	};

	const changeOutput = async (next: string) => {
		const previous = sinkId;
		setSinkId(next);
		setSinkMessage("");
		const rig = rigRef.current;
		if (!rig) return;
		try {
			await (rig.context as SinkContext).setSinkId?.(next === SYSTEM_OUTPUT ? "" : next);
			setOutput({ sampleRate: rig.context.sampleRate, channels: rig.context.destination.maxChannelCount });
		} catch {
			setSinkId(previous);
			setSinkMessage("That output could not be opened. It may have been disconnected.");
		}
	};

	useEffect(() => {
		alive.current = true;
		const media = navigator.mediaDevices;
		const supported = typeof AudioContext !== "undefined" && "setSinkId" in AudioContext.prototype && Boolean(media?.enumerateDevices);
		queueMicrotask(() => {
			if (alive.current) setSinkSupport(supported ? "yes" : "no");
		});
		const refresh = () => void listOutputs().catch(() => {});
		if (supported) {
			// Names are already visible when the visitor allowed the microphone earlier.
			refresh();
			media.addEventListener("devicechange", refresh);
		}
		return () => {
			alive.current = false;
			if (supported) media.removeEventListener("devicechange", refresh);
			cancelAnimationFrame(frameRef.current);
			voiceRef.current = null;
			void rigRef.current?.context.close();
			rigRef.current = null;
		};
	}, [listOutputs]);

	const diagnosis = heard.left && heard.right ? diagnoseChannels(heard.left, heard.right) : null;
	const statusText = playing ? playing.label : "Nothing is playing";

	return (
		<ToolShell onKeyDown={onKeyDown}>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle icon={<Headphones className="h-4 w-4" aria-hidden="true" />} title="What is playing" />
						<div className="grid grid-cols-2 gap-3">
							<SpeakerSide name="Left" db={meter[0]} active={Boolean(playing?.left)} />
							<SpeakerSide name="Right" db={meter[1]} active={Boolean(playing?.right)} />
						</div>
						<div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
							<p role="status" className="font-medium text-(--color-text-primary)">
								{statusText}
							</p>
							<Button type="button" variant="secondary" className="min-h-11" disabled={!playing} onClick={stop}>
								<Square className="h-4 w-4" aria-hidden="true" />
								Stop
							</Button>
						</div>
						<div className="space-y-2">
							<div className="flex items-baseline justify-between gap-3 text-sm">
								<span className="font-medium text-(--color-text-primary)">Tone level</span>
								<span className="font-mono text-(--color-text-secondary)">{formatDbfs(levelDb)}</span>
							</div>
							<Slider
								aria-label="Tone level in dBFS"
								value={[levelDb]}
								min={LEVEL_MIN_DB}
								max={LEVEL_MAX_DB}
								step={1}
								onValueChange={([value]) => changeLevel(value)}
							/>
							<p className="text-xs text-(--color-text-secondary)">
								Set the system volume low first, then raise it. This slider stops at −10 dBFS, so a tone never plays at full scale.
							</p>
						</div>
						{error && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>

					<ToolPanel>
						<ToolModeTabs
							ariaLabel="Speaker test"
							value={mode}
							onChange={changeMode}
							tabs={[
								{ value: "channels", label: "Left / right" },
								{ value: "phase", label: "Phase" },
								{ value: "frequency", label: "Frequency" },
							]}
						/>

						{mode === "channels" && (
							<div className="space-y-5">
								<div className="grid grid-cols-3 gap-2 sm:gap-3">
									{SIDES.map(({ side, label, key }) => (
										<BigButton key={side} pressed={playing?.id === `side-${side}`} onClick={() => playSide(side)} label={label} hint={`Key ${key}`} />
									))}
								</div>
								<BigButton
									wide
									pressed={playing?.id === "pan"}
									onClick={playPan}
									label="Sweep left to right"
									hint={pan === null ? `Noise moves across and back in ${PAN_SECONDS} s` : `Position: ${pan < -0.33 ? "left" : pan > 0.33 ? "right" : "centre"}`}
									icon={<ArrowLeftRight className="h-5 w-5" aria-hidden="true" />}
								/>
								<div className="space-y-1.5">
									<Label htmlFor="speaker-sound">Sound for Left, Both and Right</Label>
									<Select
										value={sound}
										onValueChange={(next: ChannelSound) => {
											stop();
											setSound(next);
										}}
									>
										<SelectTrigger id="speaker-sound" className="h-11 w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="beeps">Chimes: one = left, two = right</SelectItem>
											<SelectItem value="tone">Steady 440 Hz tone</SelectItem>
											<SelectItem value="noise">Pink noise</SelectItem>
										</SelectContent>
									</Select>
									<p className="text-xs text-(--color-text-secondary)">
										With chimes you can tell the channel without looking: one chime is the left channel, two the right, three both.
									</p>
								</div>
							</div>
						)}

						{mode === "phase" && (
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-2 sm:gap-3">
									<BigButton pressed={playing?.id === "phase-normal"} onClick={() => playPhase(false)} label="In phase" hint="Both cones move together" />
									<BigButton pressed={playing?.id === "phase-inverted"} onClick={() => playPhase(true)} label="Inverted" hint="Right cone moves opposite" />
								</div>
								<p className="text-sm text-(--color-text-primary)">
									Sit midway between the speakers and switch between the two while the noise plays. In phase should sound fuller in the bass and come from a point
									in the middle. Inverted should sound thin and hard to place.
								</p>
								<p className="text-sm text-(--color-text-primary)">
									If it is the other way round, one speaker is wired backwards: swap the + and − leads on one speaker only. On headphones, in-phase noise sits in
									the middle of your head and inverted noise feels spread out.
								</p>
							</div>
						)}

						{mode === "frequency" && (
							<div className="space-y-5">
								<div className="space-y-1.5">
									<Label htmlFor="speaker-tone-side">Channel</Label>
									<Select
										value={toneSide}
										onValueChange={(next: Side) => {
											stop();
											setToneSide(next);
										}}
									>
										<SelectTrigger id="speaker-tone-side" className="h-11 w-full">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="both">Both channels</SelectItem>
											<SelectItem value="left">Left only</SelectItem>
											<SelectItem value="right">Right only</SelectItem>
										</SelectContent>
									</Select>
								</div>

								<div className="space-y-3">
									<BigButton
										wide
										pressed={playing?.id === "sweep"}
										onClick={() => void playSweep()}
										label={`Sweep ${formatHz(MIN_HZ)} to ${formatHz(maxHz)}`}
										hint={`${SWEEP_SECONDS} seconds, equal time for every octave`}
									/>
									<div className="flex flex-wrap items-center justify-between gap-3">
										<p className="font-mono text-2xl font-semibold tabular-nums text-(--color-text-primary)">{sweepHz === null ? "– Hz" : formatHz(sweepHz)}</p>
										<Button
											type="button"
											variant="secondary"
											className="min-h-11"
											disabled={playing?.id !== "sweep" || sweepHz === null}
											onClick={() => sweepHz !== null && setMarks((previous) => [...previous, sweepHz].slice(-6))}
										>
											Mark this frequency
										</Button>
									</div>
									<p role="status" className="text-xs text-(--color-text-secondary)">
										{marks.length > 0
											? `Marked: ${marks.map(formatHz).join(", ")}`
											: "Press Mark when the tone first becomes audible, when it fades out, or when something buzzes."}
									</p>
								</div>

								<fieldset className="space-y-2">
									<legend className="mb-2 text-sm font-medium text-(--color-text-primary)">Single tones</legend>
									<div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
										{TONE_PRESETS.filter((hz) => hz <= maxHz).map((hz) => (
											<Button
												key={hz}
												type="button"
												variant={playing?.id === `tone-${hz}` ? "default" : "secondary"}
												aria-pressed={playing?.id === `tone-${hz}`}
												className="min-h-11 w-full px-1"
												onClick={() => playTone(hz, `tone-${hz}`)}
											>
												{formatHz(hz)}
											</Button>
										))}
									</div>
								</fieldset>

								<form
									className="flex items-end gap-3"
									onSubmit={(event) => {
										event.preventDefault();
										playCustom();
									}}
								>
									<ToolField
										label={`Your own frequency (Hz, ${MIN_HZ} to ${maxHz})`}
										inputMode="decimal"
										value={customHz}
										onChange={(event) => {
											setCustomHz(event.target.value);
											setCustomError("");
										}}
										error={customError || undefined}
										className="min-w-0 flex-1"
									/>
									<Button type="submit" className={cn("min-h-11 shrink-0", customError && "mb-5")}>
										{playing?.id === "tone-custom" ? <Square className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
										{playing?.id === "tone-custom" ? "Stop tone" : "Play tone"}
									</Button>
								</form>
							</div>
						)}
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="What did you hear?" subtitle="Play Left, then Right, and answer both to get a diagnosis." />
						{(["left", "right"] as const).map((side) => (
							<div key={side} className="space-y-1.5">
								<Label htmlFor={`heard-${side}`}>{side === "left" ? "Left button was heard" : "Right button was heard"}</Label>
								<Select value={heard[side]} onValueChange={(next: Heard) => setHeard((previous) => ({ ...previous, [side]: next }))}>
									<SelectTrigger id={`heard-${side}`} className="h-11 w-full">
										<SelectValue placeholder="Choose an answer" />
									</SelectTrigger>
									<SelectContent>
										{HEARD_OPTIONS.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						))}
						<div role="status">
							{diagnosis && (
								<div className={cn("space-y-1 border p-4", DS.radius.lg, diagnosis.ok ? "border-(--color-border-success)" : "border-(--color-border-warning)")}>
									<p className={cn("flex items-start gap-2 font-semibold", diagnosis.ok ? "text-(--color-text-success)" : "text-(--color-text-warning)")}>
										{diagnosis.ok ? (
											<CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
										) : (
											<AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
										)}
										{diagnosis.title}
									</p>
									<p className="text-sm text-(--color-text-primary)">{diagnosis.advice}</p>
								</div>
							)}
						</div>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle title="Output device" />
						{sinkSupport === "yes" && outputs.length > 0 && (
							<div className="space-y-1.5">
								<Label htmlFor="speaker-output">Play through</Label>
								<Select value={sinkId} onValueChange={(next) => void changeOutput(next)}>
									<SelectTrigger id="speaker-output" className="h-11 w-full">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value={SYSTEM_OUTPUT}>System default</SelectItem>
										{outputs.map((device) => (
											<SelectItem key={device.deviceId} value={device.deviceId}>
												{device.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						)}
						{sinkSupport === "yes" && outputs.length === 0 && (
							<>
								<p className="text-sm text-(--color-text-secondary)">
									Sound goes to the system default. To list your outputs by name, the browser asks for the microphone; the page opens it only for that moment and
									records nothing.
								</p>
								<Button type="button" variant="secondary" className="min-h-11 w-full" onClick={() => void askForOutputs()}>
									Show my output devices
								</Button>
							</>
						)}
						{sinkSupport !== "yes" && (
							<p className="text-sm text-(--color-text-secondary)">
								Sound goes to the system default.
								{sinkSupport === "no" && " This browser does not let a page pick another output, so switch it in the sound settings of your system."}
							</p>
						)}
						{sinkMessage && (
							<p role="alert" className="text-sm text-(--color-text-primary)">
								{sinkMessage}
							</p>
						)}
						<dl className="space-y-2 border-t border-(--color-border) pt-4 text-sm">
							<div className="flex justify-between gap-4">
								<dt className="text-(--color-text-secondary)">Sample rate</dt>
								<dd className="font-medium">{output ? `${output.sampleRate.toLocaleString("en-US")} Hz` : "Shown after the first sound"}</dd>
							</div>
							<div className="flex justify-between gap-4">
								<dt className="text-(--color-text-secondary)">Output channels</dt>
								<dd className="font-medium">{output ? output.channels : "–"}</dd>
							</div>
						</dl>
						{output && output.channels < 2 && (
							<p role="alert" className="text-sm text-(--color-text-warning)">
								This output reports one channel, so left and right are mixed before you hear them.
							</p>
						)}
						{output && output.sampleRate <= 24000 && (
							<p role="alert" className="text-sm text-(--color-text-warning)">
								The low sample rate suggests a Bluetooth headset in call mode. Close programs that use its microphone and reload the page.
							</p>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

function SpeakerSide({ name, db, active }: { name: "Left" | "Right"; db: number; active: boolean }) {
	const Icon = active ? Volume2 : VolumeX;
	return (
		<div
			data-side={name.toLowerCase()}
			data-active={active}
			className={cn(
				"flex flex-col items-center gap-2 border-2 p-4 text-center",
				DS.radius.lg,
				active ? "border-(--color-accent) bg-(--color-background-muted)" : "border-(--color-border)",
			)}
		>
			<Icon className={cn("h-9 w-9", active ? "text-(--color-text-accent)" : "text-(--color-text-secondary)")} aria-hidden="true" />
			<p className="text-base font-semibold text-(--color-text-primary)">
				{name}: {active ? "playing" : "off"}
			</p>
			<div className={cn("h-2.5 w-full overflow-hidden bg-(--color-background-body) border border-(--color-border)", DS.radius.full)} aria-hidden="true">
				<div className="h-full bg-(--color-accent)" style={{ width: `${meterFraction(db) * 100}%` }} />
			</div>
			<p className="font-mono text-[11px] text-(--color-text-secondary)">{formatDbfs(db)}</p>
		</div>
	);
}

function BigButton({
	label,
	hint,
	pressed,
	onClick,
	wide = false,
	icon,
}: {
	label: string;
	hint: string;
	pressed: boolean;
	onClick: () => void;
	wide?: boolean;
	icon?: React.ReactNode;
}) {
	return (
		<button
			type="button"
			aria-pressed={pressed}
			onClick={onClick}
			className={cn(
				"flex flex-col items-center justify-center gap-1 border-2 px-2 py-3 text-center transition-colors motion-reduce:transition-none",
				"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
				DS.radius.lg,
				wide ? "min-h-20 w-full" : "min-h-28",
				pressed
					? "border-(--color-accent) bg-(--color-accent) text-(--color-on-accent)"
					: "border-(--color-border-emphasized) bg-(--color-background-card) text-(--color-text-primary) hover:bg-(--color-background-muted)",
			)}
		>
			<span className="flex items-center gap-2 text-lg font-semibold">
				{pressed ? <Square className="h-5 w-5" aria-hidden="true" /> : (icon ?? <Play className="h-5 w-5" aria-hidden="true" />)}
				{label}
			</span>
			<span className={cn("text-xs", pressed ? "text-(--color-on-accent)" : "text-(--color-text-secondary)")}>{pressed ? `${wide ? `${hint}. ` : ""}Press to stop` : hint}</span>
		</button>
	);
}

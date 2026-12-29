"use client";

import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Circle, Download, Mic, MicOff, Square, Volume1, VolumeX } from "lucide-react";
import {
	ToolShell,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	DS,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { encodeWavPcm16 } from "@/lib/audio/joiner-utils";
import {
	LevelWindow,
	METER_FLOOR_DB,
	type MicVerdict,
	type VerdictId,
	formatDbfs,
	measureBlock,
	meterFraction,
	micVerdict,
	silentChannel,
	toDbfs,
} from "@/lib/device/mic-levels";
import { type MicProblem, detectPlatform, explainMicError, preflightProblem } from "@/lib/device/mic-errors";
import {
	PROCESSING_KEYS,
	PROCESSING_LABELS,
	type ProcessingChoice,
	type ProcessingKey,
	appliedState,
	buildMicConstraints,
	pickRecordingType,
	processingSummary,
} from "@/lib/device/mic-constraints";
import { cn } from "@/lib/utils";

type Status = "idle" | "requesting" | "live";

interface Reading {
	peakDb: number;
	rmsDb: number;
	loudestDb: number;
	clipped: boolean;
	/** Peak per channel; one entry for a mono track. */
	channels: number[];
}

interface Clip {
	id: number;
	url: string;
	fileName: string;
	seconds: number | null;
	peakDb: number;
	clipped: boolean;
	processing: string;
}

interface AudioRig {
	context: AudioContext;
	source: MediaStreamAudioSourceNode;
	splitter: ChannelSplitterNode;
	analysers: AnalyserNode[];
}

const FFT_SIZE = 4096;
const CLIP_SECONDS = 10;
const MAX_CLIPS = 3;
const HISTORY_COLUMNS = 180;
const COLUMN_MS = 33;
const READING_MS = 250;
const RESTING: Reading = {
	peakDb: Number.NEGATIVE_INFINITY,
	rmsDb: Number.NEGATIVE_INFINITY,
	loudestDb: Number.NEGATIVE_INFINITY,
	clipped: false,
	channels: [Number.NEGATIVE_INFINITY],
};

const VERDICT_LOOK: Record<VerdictId, { icon: typeof Mic; box: string; text: string }> = {
	hearing: { icon: CheckCircle2, box: "border-(--color-border-success)", text: "text-(--color-text-success)" },
	quiet: { icon: Volume1, box: "border-(--color-border-warning)", text: "text-(--color-text-warning)" },
	clipping: { icon: AlertTriangle, box: "border-(--color-border-error)", text: "text-(--color-text-error)" },
	silent: { icon: VolumeX, box: "border-(--color-border-emphasized)", text: "text-(--color-text-primary)" },
};

function readContext(message?: string) {
	return {
		secure: window.isSecureContext,
		supported: typeof navigator.mediaDevices?.getUserMedia === "function",
		framed: window.self !== window.top,
		platform: detectPlatform(navigator.userAgent),
		message,
	};
}

export default function MicTest() {
	const [status, setStatus] = useState<Status>("idle");
	const [problem, setProblem] = useState<MicProblem | null>(null);
	const [choice, setChoice] = useState<ProcessingChoice>({ echoCancellation: true, noiseSuppression: true, autoGainControl: true });
	const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
	const [deviceId, setDeviceId] = useState("");
	const [settings, setSettings] = useState<MediaTrackSettings | null>(null);
	const [trackLabel, setTrackLabel] = useState("");
	const [systemMuted, setSystemMuted] = useState(false);
	const [reading, setReading] = useState<Reading>(RESTING);
	const [verdict, setVerdict] = useState<MicVerdict | null>(null);
	const [recordedSeconds, setRecordedSeconds] = useState<number | null>(null);
	const [recordError, setRecordError] = useState("");
	const [clips, setClips] = useState<Clip[]>([]);

	const session = useRef(0);
	const streamRef = useRef<MediaStream | null>(null);
	const contextRef = useRef<AudioContext | null>(null);
	const rigRef = useRef<AudioRig | null>(null);
	const frameRef = useRef(0);
	const recorderRef = useRef<MediaRecorder | null>(null);
	const recordTimer = useRef<ReturnType<typeof setInterval> | null>(null);
	/** Levels of the recording in progress, taken from the live signal rather than the compressed clip. */
	const takeLevel = useRef<{ peak: number; clipped: boolean } | null>(null);
	const clipCount = useRef(0);
	const clipUrls = useRef<string[]>([]);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const rmsBarRef = useRef<HTMLDivElement>(null);
	const peakMarkRef = useRef<HTMLDivElement>(null);

	/** Stops the microphone and the drawing loop. The browser's recording light goes out. */
	const release = useCallback(() => {
		cancelAnimationFrame(frameRef.current);
		if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
		if (rigRef.current) {
			rigRef.current.source.disconnect();
			rigRef.current.splitter.disconnect();
			rigRef.current = null;
		}
		for (const track of streamRef.current?.getTracks() ?? []) {
			track.onended = null;
			track.onmute = null;
			track.onunmute = null;
			track.stop();
		}
		streamRef.current = null;
		if (rmsBarRef.current) rmsBarRef.current.style.width = "0%";
		if (peakMarkRef.current) peakMarkRef.current.style.left = "0%";
	}, []);

	const refreshDevices = useCallback(async () => {
		if (!navigator.mediaDevices?.enumerateDevices) return;
		const all = await navigator.mediaDevices.enumerateDevices();
		setDevices(all.filter((device) => device.kind === "audioinput" && device.deviceId));
	}, []);

	const runMeter = useCallback((rig: AudioRig) => {
		const buffers = rig.analysers.map(() => new Float32Array(FFT_SIZE));
		const window3s = new LevelWindow(3000);
		const history: number[] = [];
		const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const startedAt = performance.now();
		let columnAt = 0;
		let columnPeak = 0;
		let readingAt = 0;
		let readingPeak = 0;
		let readingRms = 0;
		let readingChannels = rig.analysers.map(() => 0);
		let loudest = 0;
		let drawnAt = 0;
		let shown: VerdictId | "none" = "none";
		let shownTitle = "";
		let shownAt = 0;
		let heldPeak = 0;

		const tick = (now: number) => {
			const levels = rig.analysers.map((analyser, i) => {
				analyser.getFloatTimeDomainData(buffers[i]);
				return measureBlock(buffers[i]);
			});
			const peak = Math.max(...levels.map((l) => l.peak));
			const rms = Math.max(...levels.map((l) => l.rms));
			const clipped = levels.some((l) => l.clipped);
			window3s.push(now, { peak, clipped });
			loudest = Math.max(loudest, peak);
			columnPeak = Math.max(columnPeak, peak);
			readingPeak = Math.max(readingPeak, peak);
			readingRms = Math.max(readingRms, rms);
			readingChannels = readingChannels.map((held, i) => Math.max(held, levels[i].peak));
			const take = takeLevel.current;
			if (take) {
				take.peak = Math.max(take.peak, peak);
				take.clipped ||= clipped;
			}

			if (now - columnAt >= COLUMN_MS) {
				history.push(columnPeak);
				if (history.length > HISTORY_COLUMNS) history.shift();
				columnAt = now;
				columnPeak = 0;
			}
			if (now - drawnAt >= (calm ? 500 : 0)) {
				heldPeak = Math.max(peak, heldPeak * 0.97);
				if (rmsBarRef.current) rmsBarRef.current.style.width = `${meterFraction(toDbfs(rms)) * 100}%`;
				if (peakMarkRef.current) peakMarkRef.current.style.left = `${meterFraction(toDbfs(heldPeak)) * 100}%`;
				if (canvasRef.current) drawHistory(canvasRef.current, history);
				drawnAt = now;
			}
			if (now - readingAt >= READING_MS) {
				const recent = window3s.summary();
				setReading({
					peakDb: toDbfs(readingPeak),
					rmsDb: toDbfs(readingRms),
					loudestDb: toDbfs(loudest),
					clipped: recent.clipped,
					channels: readingChannels.map(toDbfs),
				});
				readingAt = now;
				readingPeak = 0;
				readingRms = 0;
				readingChannels = readingChannels.map(() => 0);
				const next = micVerdict(recent);
				const changed = next.id !== shown || next.title !== shownTitle;
				// Give the device a moment to open, and do not swap messages faster than they can be read.
				if (now - startedAt > 900 && (changed ? now - shownAt > 900 : next.id === "hearing")) {
					setVerdict((previous) => (previous?.title === next.title && previous.detail === next.detail ? previous : next));
					if (changed) shownAt = now;
					shown = next.id;
					shownTitle = next.title;
				}
			}
			frameRef.current = requestAnimationFrame(tick);
		};
		frameRef.current = requestAnimationFrame(tick);
	}, []);

	const open = useCallback(
		async (nextChoice: ProcessingChoice, nextDevice: string) => {
			const id = ++session.current;
			release();
			setProblem(null);
			setVerdict(null);
			setReading(RESTING);
			setSystemMuted(false);
			const stopped = preflightProblem(readContext());
			if (stopped) {
				setStatus("idle");
				setProblem(stopped);
				return;
			}
			setStatus("requesting");
			try {
				// Created inside the click, before the first await, so it is allowed to run.
				if (!contextRef.current || contextRef.current.state === "closed") contextRef.current = new AudioContext();
				const context = contextRef.current;
				const stream = await navigator.mediaDevices.getUserMedia(buildMicConstraints(nextChoice, nextDevice));
				if (id !== session.current) {
					for (const track of stream.getTracks()) track.stop();
					return;
				}
				streamRef.current = stream;
				if (context.state !== "running") await context.resume();
				if (id !== session.current) return;
				const track = stream.getAudioTracks()[0];
				const applied = track.getSettings();
				const channels = applied.channelCount === 2 ? 2 : 1;
				const source = context.createMediaStreamSource(stream);
				const splitter = context.createChannelSplitter(2);
				source.connect(splitter);
				// One analyser per channel: a stereo input with a dead side would otherwise read 6 dB low.
				const analysers = Array.from({ length: channels }, (_, channel) => {
					const analyser = context.createAnalyser();
					analyser.fftSize = FFT_SIZE;
					splitter.connect(analyser, channel);
					return analyser;
				});
				const rig = { context, source, splitter, analysers };
				rigRef.current = rig;
				setSettings(applied);
				setTrackLabel(track.label);
				setDeviceId(applied.deviceId ?? nextDevice);
				setSystemMuted(track.muted);
				track.onmute = () => setSystemMuted(true);
				track.onunmute = () => setSystemMuted(false);
				track.onended = () => {
					session.current++;
					release();
					setStatus("idle");
					setProblem({
						id: "interrupted",
						title: "The microphone was disconnected",
						cause: "The input stopped while the test was running. It was unplugged, switched off or its permission was withdrawn.",
						steps: ["Reconnect it, or press Try again to use the system default input."],
					});
				};
				setStatus("live");
				runMeter(rig);
				void refreshDevices();
			} catch (error) {
				if (id !== session.current) return;
				release();
				setStatus("idle");
				setSettings(null);
				const name = error instanceof Error || error instanceof DOMException ? error.name : "";
				const message = error instanceof Error || error instanceof DOMException ? error.message : "";
				if (name === "OverconstrainedError" || name === "NotFoundError") setDeviceId("");
				setProblem(explainMicError(name, readContext(message)));
			}
		},
		[refreshDevices, release, runMeter],
	);

	const stop = useCallback(() => {
		session.current++;
		release();
		setStatus("idle");
		setSystemMuted(false);
	}, [release]);

	const onProcessingChange = (key: ProcessingKey, on: boolean) => {
		const next = { ...choice, [key]: on };
		setChoice(next);
		if (status !== "idle") void open(next, deviceId);
	};

	const onDeviceChange = (next: string) => {
		setDeviceId(next);
		void open(choice, next);
	};

	const finishClip = useCallback(async (blob: Blob, processing: string, level: { peak: number; clipped: boolean }) => {
		let playable = blob;
		let seconds: number | null = null;
		let extension = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
		try {
			// Decoded to WAV because recorded WebM files carry no length, which breaks the seek bar.
			const context = contextRef.current;
			if (!context) return;
			const audio = await context.decodeAudioData(await blob.arrayBuffer());
			const data = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
			seconds = audio.duration;
			playable = encodeWavPcm16(data, audio.sampleRate);
			extension = "wav";
		} catch {
			// The original recording still plays; only its length stays unknown.
		}
		if (!contextRef.current) return;
		const url = URL.createObjectURL(playable);
		const id = ++clipCount.current;
		clipUrls.current = [url, ...clipUrls.current];
		for (const old of clipUrls.current.splice(MAX_CLIPS)) URL.revokeObjectURL(old);
		setClips((previous) =>
			[{ id, url, fileName: `mic-test-${id}.${extension}`, seconds, peakDb: toDbfs(level.peak), clipped: level.clipped, processing }, ...previous].slice(0, MAX_CLIPS),
		);
	}, []);

	const stopRecording = useCallback(() => {
		if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
	}, []);

	const startRecording = () => {
		const stream = streamRef.current;
		if (!stream) return;
		setRecordError("");
		if (typeof MediaRecorder === "undefined") {
			setRecordError("This browser cannot record audio on a page. The live meter still works.");
			return;
		}
		try {
			const type = pickRecordingType((candidate) => MediaRecorder.isTypeSupported(candidate));
			const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
			const parts: Blob[] = [];
			const processing = processingSummary(settings);
			const startedAt = performance.now();
			const level = { peak: 0, clipped: false };
			recorder.ondataavailable = (event) => {
				if (event.data.size > 0) parts.push(event.data);
			};
			recorder.onstop = () => {
				if (recordTimer.current) clearInterval(recordTimer.current);
				recordTimer.current = null;
				recorderRef.current = null;
				takeLevel.current = null;
				setRecordedSeconds(null);
				if (parts.length > 0) void finishClip(new Blob(parts, { type: recorder.mimeType }), processing, level);
				else setRecordError("The recording came back empty. Try once more.");
			};
			recorderRef.current = recorder;
			recorder.start();
			takeLevel.current = level;
			setRecordedSeconds(0);
			recordTimer.current = setInterval(() => {
				const elapsed = (performance.now() - startedAt) / 1000;
				setRecordedSeconds(Math.min(CLIP_SECONDS, elapsed));
				if (elapsed >= CLIP_SECONDS) stopRecording();
			}, 100);
		} catch {
			recorderRef.current = null;
			setRecordError("The browser refused to start a recording. Stop the test, start it again and retry.");
		}
	};

	// A permission that is already refused is shown before the visitor presses anything.
	useEffect(() => {
		let active = true;
		let permission: PermissionStatus | null = null;
		const update = () => {
			if (!active || !permission) return;
			if (permission.state === "denied") setProblem((current) => current ?? explainMicError("NotAllowedError", readContext("denied")));
			else setProblem((current) => (current?.id === "blocked" ? null : current));
		};
		const blocked = preflightProblem(readContext());
		if (blocked) queueMicrotask(() => active && setProblem(blocked));
		else {
			navigator.permissions
				?.query({ name: "microphone" as PermissionName })
				.then((result) => {
					permission = result;
					update();
					result.onchange = update;
				})
				.catch(() => {
					// Some browsers do not know this permission name. The prompt will tell.
				});
		}
		return () => {
			active = false;
			if (permission) permission.onchange = null;
		};
	}, []);

	useEffect(() => {
		const media = navigator.mediaDevices;
		if (!media?.addEventListener) return;
		const onChange = () => {
			if (streamRef.current) void refreshDevices();
		};
		media.addEventListener("devicechange", onChange);
		return () => media.removeEventListener("devicechange", onChange);
	}, [refreshDevices]);

	useEffect(
		() => () => {
			session.current++;
			if (recorderRef.current) recorderRef.current.onstop = null;
			if (recordTimer.current) clearInterval(recordTimer.current);
			release();
			void contextRef.current?.close();
			contextRef.current = null;
			for (const url of clipUrls.current) URL.revokeObjectURL(url);
			clipUrls.current = [];
		},
		[release],
	);

	const live = status === "live";
	const recording = recordedSeconds !== null;
	const deadSide = silentChannel(reading.channels);

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<ToolSectionTitle
							icon={<Mic className="h-4 w-4" aria-hidden="true" />}
							title="Live level"
							subtitle="Start, allow the microphone, then speak the way you would on a call."
						/>
						<Button
							type="button"
							size="lg"
							variant={live ? "secondary" : "default"}
							className="w-full min-h-12"
							disabled={status === "requesting"}
							onClick={() => (live ? stop() : void open(choice, deviceId))}
						>
							{live ? <MicOff className="h-5 w-5" aria-hidden="true" /> : <Mic className="h-5 w-5" aria-hidden="true" />}
							{live ? "Stop mic test" : status === "requesting" ? "Waiting for permission" : problem ? "Try again" : "Start mic test"}
						</Button>

						{problem && <ProblemPanel problem={problem} />}
						<VerdictPanel status={status} verdict={verdict} loudestDb={reading.loudestDb} systemMuted={systemMuted} hidden={problem !== null} />
						<LevelMeter reading={reading} rmsBarRef={rmsBarRef} peakMarkRef={peakMarkRef} />

						<div className="space-y-1.5">
							<canvas
								ref={canvasRef}
								role="img"
								aria-label="Waveform of the last six seconds"
								className={cn("block h-24 w-full bg-(--color-background-muted) text-(--color-text-accent)", DS.radius.lg)}
							/>
							<p className="text-xs text-(--color-text-secondary)">Waveform, last 6 seconds. Quiet sounds are drawn taller than they are so you can see them.</p>
						</div>

						<div className={cn(DS.kpiBar.container, "sm:grid-cols-2")}>
							<Stat label="Peak" value={live ? formatDbfs(reading.peakDb) : "–"} />
							<Stat label="RMS" value={live ? formatDbfs(reading.rmsDb) : "–"} />
							<Stat label="Loudest" value={live ? formatDbfs(reading.loudestDb) : "–"} />
							<Stat label="Clipping" value={live ? (reading.clipped ? "Yes" : "No") : "–"} />
						</div>
						{live && reading.channels.length === 2 && (
							<p className="font-mono text-xs text-(--color-text-secondary)">
								Left {formatDbfs(reading.channels[0])} · Right {formatDbfs(reading.channels[1])}
							</p>
						)}
						{live && deadSide !== null && (
							<p className="text-sm text-(--color-text-warning)">
								Only the {deadSide === 0 ? "right" : "left"} channel carries sound. Listeners may hear you on one side; set the input to mono if your app allows it.
							</p>
						)}
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle
							icon={<Circle className="h-4 w-4" aria-hidden="true" />}
							title="Record and play back"
							subtitle={`Up to ${CLIP_SECONDS} seconds. Change a setting on this page and record again to compare; the last ${MAX_CLIPS} clips stay here.`}
						/>
						<div className="flex flex-wrap items-center gap-3">
							<Button type="button" variant={recording ? "destructive" : "default"} className="min-h-11" disabled={!live} onClick={recording ? stopRecording : startRecording}>
								{recording ? <Square className="h-4 w-4" aria-hidden="true" /> : <Circle className="h-4 w-4" aria-hidden="true" />}
								{recording ? "Stop recording" : "Record a clip"}
							</Button>
							<span className="font-mono text-xs text-(--color-text-secondary)">
								{recording ? `${recordedSeconds.toFixed(1)} s of ${CLIP_SECONDS} s` : live ? "Ready" : "Start the mic test first."}
							</span>
						</div>
						{recordError && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{recordError}
							</p>
						)}
						<p role="status" className="sr-only">
							{recording ? "Recording" : clips.length > 0 ? `Clip ${clips[0].id} is ready to play` : ""}
						</p>
						{clips.length > 0 && (
							<ul className="space-y-4">
								{clips.map((clip) => (
									<li key={clip.id} className="space-y-2">
										<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
											<span className="font-medium text-(--color-text-primary)">
												Clip {clip.id}
												{clip.seconds !== null && `, ${clip.seconds.toFixed(1)} s`}
											</span>
											<span className="text-(--color-text-secondary)">
												Peak {formatDbfs(clip.peakDb)}
												{clip.clipped && ", clipped"} · {clip.processing}
											</span>
										</div>
										{/* biome-ignore lint/a11y/useMediaCaption: the visitor's own test recording has no captions. */}
										<audio controls src={clip.url} aria-label={`Play clip ${clip.id}`} className="w-full" />
										<a
											href={clip.url}
											download={clip.fileName}
											className="inline-flex min-h-8 items-center gap-1.5 text-xs text-(--color-text-accent) underline underline-offset-4"
										>
											<Download className="h-3.5 w-3.5" aria-hidden="true" />
											Save clip {clip.id}
										</a>
									</li>
								))}
							</ul>
						)}
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Input device" />
						{devices.length > 0 ? (
							<div className="space-y-1.5">
								<Label htmlFor="mic-input-device">Microphone</Label>
								<Select value={deviceId} onValueChange={onDeviceChange}>
									<SelectTrigger id="mic-input-device" className="h-11 w-full">
										<SelectValue placeholder="Choose a microphone" />
									</SelectTrigger>
									<SelectContent>
										{devices.map((device, index) => (
											<SelectItem key={device.deviceId} value={device.deviceId}>
												{device.label || `Microphone ${index + 1}`}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								<p className="text-xs text-(--color-text-secondary)">
									{devices.length === 1 ? "One input found." : `${devices.length} inputs found.`} The list updates when you plug something in.
								</p>
							</div>
						) : (
							<p className="text-sm text-(--color-text-secondary)">
								Your microphones are listed here once you allow access. Browsers hide their names until then.
							</p>
						)}
						<dl className="space-y-2 border-t border-(--color-border) pt-4 text-sm">
							<Detail term="In use" value={live ? trackLabel || "Unnamed input" : "–"} />
							<Detail
								term="Sample rate"
								value={live ? (settings?.sampleRate ? `${settings.sampleRate.toLocaleString("en-US")} Hz` : "Not reported") : "–"}
							/>
							<Detail
								term="Channels"
								value={live ? (settings?.channelCount ? `${settings.channelCount} (${settings.channelCount === 1 ? "mono" : "stereo"})` : "Not reported") : "–"}
							/>
						</dl>
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle
							title="Browser processing"
							subtitle="On is what call apps use. Turn all three off to hear the bare microphone. Each change opens the microphone again."
						/>
						<ul className="space-y-4">
							{PROCESSING_KEYS.map((key) => {
								const applied = appliedState(settings, key);
								const differs = live && applied !== "unreported" && (applied === "on") !== choice[key];
								return (
									<li key={key} className="flex items-center justify-between gap-3">
										<div>
											<Label htmlFor={`mic-${key}`}>{PROCESSING_LABELS[key]}</Label>
											<p className={cn("mt-1 text-xs", differs ? "text-(--color-text-warning)" : "text-(--color-text-secondary)")}>
												{!live
													? "Applied when the test starts"
													: applied === "unreported"
														? "Browser does not report it"
														: `Applied: ${applied}${differs ? " (the browser did not follow the switch)" : ""}`}
											</p>
										</div>
										<Switch
											id={`mic-${key}`}
											aria-label={PROCESSING_LABELS[key]}
											checked={choice[key]}
											disabled={status === "requesting"}
											onCheckedChange={(on) => onProcessingChange(key, on)}
										/>
									</li>
								);
							})}
						</ul>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

function Stat({ label, value }: { label: string; value: string }) {
	return (
		<div className={DS.kpiBar.item}>
			<span className={DS.kpiBar.label}>{label}</span>
			<span className={cn(DS.kpiBar.value, "tabular-nums")}>{value}</span>
		</div>
	);
}

function Detail({ term, value }: { term: string; value: string }) {
	return (
		<div className="flex items-baseline justify-between gap-4">
			<dt className="shrink-0 text-(--color-text-secondary)">{term}</dt>
			<dd className="min-w-0 break-words text-right font-medium text-(--color-text-primary)">{value}</dd>
		</div>
	);
}

function ProblemPanel({ problem }: { problem: MicProblem }) {
	return (
		<div role="alert" className={cn("space-y-2 border border-(--color-border-error) p-4", DS.radius.lg)}>
			<p className="flex items-center gap-2 font-semibold text-(--color-text-error)">
				<AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
				{problem.title}
			</p>
			<p className="text-sm text-(--color-text-primary)">{problem.cause}</p>
			<ol className="list-decimal space-y-1 pl-5 text-sm text-(--color-text-primary)">
				{problem.steps.map((step) => (
					<li key={step}>{step}</li>
				))}
			</ol>
		</div>
	);
}

function VerdictPanel({
	status,
	verdict,
	loudestDb,
	systemMuted,
	hidden,
}: {
	status: Status;
	verdict: MicVerdict | null;
	loudestDb: number;
	systemMuted: boolean;
	hidden: boolean;
}) {
	const live = status === "live";
	const muted = live && systemMuted;
	const look = live && verdict && !muted ? VERDICT_LOOK[verdict.id] : null;
	const Icon = muted ? VolumeX : (look?.icon ?? Mic);
	const stopped = status === "idle" && verdict !== null;
	const asking = status === "requesting";
	const title = muted ? "Muted by the system" : live ? (verdict?.title ?? "Listening") : asking ? "Waiting for permission" : stopped ? "Stopped" : "Not running";
	const detail = muted
		? "The browser reports that this input is muted outside the page. Check the mute switch, the keyboard mute key and the system sound settings."
		: live
			? (verdict?.detail ?? "Say a few words at your normal volume.")
			: asking
				? "Choose Allow in the browser prompt. If no prompt appears, look for a microphone icon in the address bar."
				: stopped
					? `Loudest peak in this test: ${formatDbfs(loudestDb)}. The microphone is released.`
					: "The result appears here: hearing you, very quiet, clipping or silent.";
	return (
		<div role="status" className={cn("flex min-h-24 items-start gap-3 border p-4", DS.radius.lg, look?.box ?? "border-(--color-border)", hidden && "hidden")}>
			<Icon className={cn("mt-0.5 h-6 w-6 shrink-0", look?.text ?? "text-(--color-text-secondary)")} aria-hidden="true" />
			<div className="space-y-1">
				<p className={cn("text-lg font-semibold leading-tight", look?.text ?? "text-(--color-text-primary)")}>{title}</p>
				<p className="text-sm text-(--color-text-secondary)">{detail}</p>
			</div>
		</div>
	);
}

function LevelMeter({
	reading,
	rmsBarRef,
	peakMarkRef,
}: {
	reading: Reading;
	rmsBarRef: RefObject<HTMLDivElement | null>;
	peakMarkRef: RefObject<HTMLDivElement | null>;
}) {
	const now = Number.isFinite(reading.peakDb) ? Math.max(METER_FLOOR_DB, Math.round(reading.peakDb)) : METER_FLOOR_DB;
	const at = (db: number) => `${meterFraction(db) * 100}%`;
	return (
		<div className="space-y-1.5">
			<div
				role="meter"
				aria-label="Input level"
				aria-valuemin={METER_FLOOR_DB}
				aria-valuemax={0}
				aria-valuenow={now}
				aria-valuetext={`Peak ${formatDbfs(reading.peakDb)}`}
				className={cn("relative h-6 overflow-hidden border border-(--color-border-emphasized) bg-(--color-background-muted)", DS.radius.lg)}
			>
				<div ref={rmsBarRef} data-meter="rms" className="absolute inset-y-0 left-0 bg-(--color-accent)" style={{ width: "0%" }} />
				<div className="absolute inset-y-0 w-px bg-(--color-border-emphasized)" style={{ left: at(-30) }} />
				<div className="absolute inset-y-0 w-px bg-(--color-border-emphasized)" style={{ left: at(-6) }} />
				<div ref={peakMarkRef} data-meter="peak" className="absolute inset-y-0 w-1 -translate-x-1/2 bg-(--color-text-primary)" style={{ left: "0%" }} />
			</div>
			<div className="relative h-8 text-[11px] text-(--color-text-secondary)" aria-hidden="true">
				<span className="absolute left-0">−60</span>
				<span className="absolute left-1/4 -translate-x-1/2">Quiet</span>
				<span className="absolute left-1/2 -translate-x-1/2">−30</span>
				<span className="absolute left-[70%] -translate-x-1/2">Good</span>
				<span className="absolute left-[90%] -translate-x-1/2">−6</span>
				<span className="absolute right-0">0</span>
				<span className="absolute bottom-0 left-0">Bar: RMS. Thin line: peak. Scale in dBFS.</span>
			</div>
		</div>
	);
}

/** Draws one mirrored column per time step, newest at the right. */
function drawHistory(canvas: HTMLCanvasElement, history: number[]) {
	const ratio = window.devicePixelRatio || 1;
	const width = Math.round(canvas.clientWidth * ratio);
	const height = Math.round(canvas.clientHeight * ratio);
	if (canvas.width !== width || canvas.height !== height) {
		canvas.width = width;
		canvas.height = height;
	}
	const pen = canvas.getContext("2d");
	if (!pen || width === 0) return;
	pen.clearRect(0, 0, width, height);
	pen.fillStyle = getComputedStyle(canvas).color;
	const step = width / HISTORY_COLUMNS;
	const middle = height / 2;
	const offset = HISTORY_COLUMNS - history.length;
	for (let i = 0; i < history.length; i++) {
		const reach = Math.max(ratio / 2, Math.sqrt(Math.min(1, history[i])) * (middle - ratio * 2));
		pen.fillRect((offset + i) * step, middle - reach, Math.max(ratio, step * 0.7), reach * 2);
	}
}

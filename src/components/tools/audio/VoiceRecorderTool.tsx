"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Download, Loader2, Mic, Pause, Play, Square, Trash2 } from "lucide-react";
import { DS, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { trackToolAction } from "@/lib/analytics";
import { formatClock, recordingName } from "@/lib/audio/recording";
import { buildMicConstraints, pickRecordingType } from "@/lib/device/mic-constraints";
import { type MicProblem, detectPlatform, explainMicError, preflightProblem } from "@/lib/device/mic-errors";
import { measureBlock, meterFraction, toDbfs } from "@/lib/device/mic-levels";
import { cn } from "@/lib/utils";

type Status = "idle" | "requesting" | "recording" | "paused" | "saving";
type Clip = { id: number; name: string; blob: Blob; url: string; seconds: number; extension: string; saved: boolean };
type Format = "original" | "wav" | "mp3";

/** Everything that has to be shut down when a recording ends. */
type Session = {
	stream: MediaStream;
	recorder: MediaRecorder;
	context?: AudioContext;
	frame: number;
	lock?: WakeLockSentinel;
	/** Milliseconds recorded before the current stretch, and when that stretch began. Pauses do not count. */
	banked: number;
	since: number;
	discard: boolean;
};

const elapsedMs = (session: Session) => session.banked + (session.since ? performance.now() - session.since : 0);

function micContext(message?: string) {
	return {
		secure: window.isSecureContext,
		supported: typeof navigator.mediaDevices?.getUserMedia === "function",
		framed: window.self !== window.top,
		platform: detectPlatform(navigator.userAgent),
		message,
	};
}

export default function VoiceRecorderTool() {
	const [status, setStatus] = useState<Status>("idle");
	const [clean, setClean] = useState(true);
	const [seconds, setSeconds] = useState(0);
	const [silent, setSilent] = useState(false);
	const [problem, setProblem] = useState<MicProblem | null>(null);
	const [error, setError] = useState("");
	const [note, setNote] = useState("");
	const [clips, setClips] = useState<Clip[]>([]);
	const [converting, setConverting] = useState("");
	const session = useRef<Session | null>(null);
	const attempt = useRef(0);
	const alive = useRef(true);
	const count = useRef(0);
	const urls = useRef(new Set<string>());
	const bar = useRef<HTMLDivElement>(null);

	const close = useCallback((current: Session) => {
		cancelAnimationFrame(current.frame);
		for (const track of current.stream.getTracks()) {
			track.onended = null;
			track.stop();
		}
		void current.context?.close();
		void current.lock?.release().catch(() => undefined);
		if (bar.current) bar.current.style.width = "0%";
		if (session.current === current) session.current = null;
	}, []);

	useEffect(() => {
		alive.current = true;
		const kept = urls.current;
		return () => {
			alive.current = false;
			attempt.current++;
			const current = session.current;
			if (current) {
				current.discard = true;
				if (current.recorder.state !== "inactive") current.recorder.stop();
				close(current);
			}
			for (const url of kept) URL.revokeObjectURL(url);
			kept.clear();
		};
	}, [close]);

	const unsaved = status === "recording" || status === "paused" || clips.some((clip) => !clip.saved);
	useEffect(() => {
		if (!unsaved) return;
		const warn = (event: BeforeUnloadEvent) => event.preventDefault();
		window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, [unsaved]);

	/** Moves the level bar and the clock, and notices a microphone that sends nothing. */
	const watch = useCallback((current: Session, analyser?: AnalyserNode) => {
		const samples = analyser ? new Float32Array(analyser.fftSize) : undefined;
		let heardAt = performance.now();
		let shownSecond = -1;
		const tick = (now: number) => {
			current.frame = requestAnimationFrame(tick);
			const second = Math.floor(elapsedMs(current) / 1000);
			if (second !== shownSecond) {
				shownSecond = second;
				setSeconds(second);
				setSilent(Boolean(analyser) && now - heardAt > 3000);
			}
			if (!analyser || !samples) return;
			if (!current.since) {
				heardAt = now;
				if (bar.current) bar.current.style.width = "0%";
				return;
			}
			analyser.getFloatTimeDomainData(samples);
			const level = toDbfs(measureBlock(samples).peak);
			if (level > -60) heardAt = now;
			if (bar.current) bar.current.style.width = `${meterFraction(level) * 100}%`;
		};
		current.frame = requestAnimationFrame(tick);
	}, []);

	const start = async () => {
		setProblem(null);
		setError("");
		setNote("");
		setSilent(false);
		const blocked = preflightProblem(micContext());
		if (blocked) {
			setProblem(blocked);
			return;
		}
		if (typeof MediaRecorder === "undefined") {
			setError("This browser cannot record sound on a web page. Update it, or use the recorder app of your device.");
			return;
		}
		const id = ++attempt.current;
		setStatus("requesting");
		let stream: MediaStream | undefined;
		try {
			stream = await navigator.mediaDevices.getUserMedia(buildMicConstraints({ echoCancellation: clean, noiseSuppression: clean, autoGainControl: clean }));
			if (id !== attempt.current) {
				for (const track of stream.getTracks()) track.stop();
				return;
			}
			const type = pickRecordingType((candidate) => MediaRecorder.isTypeSupported(candidate));
			const recorder = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 128_000 });
			const current: Session = { stream, recorder, frame: 0, banked: 0, since: 0, discard: false };
			session.current = current;
			const parts: Blob[] = [];
			recorder.ondataavailable = (event) => {
				if (event.data.size) parts.push(event.data);
			};
			recorder.onerror = () => setError("The browser stopped the recording because of an error. What was recorded until then is kept below.");
			recorder.onstop = async () => {
				const length = elapsedMs(current);
				close(current);
				if (current.discard) return;
				if (!parts.length) {
					setStatus("idle");
					setError("The recording came back empty. Check that the microphone is not muted and try again.");
					return;
				}
				setStatus("saving");
				const mime = (parts[0].type || recorder.mimeType).split(";")[0];
				let blob = new Blob(parts, { type: mime });
				if (mime.endsWith("/webm")) {
					// Recorded WebM carries no length, so players show no seek bar. Write it in.
					const { fillWebmDuration } = await import("@/lib/engines/webm-duration");
					blob = await fillWebmDuration(blob, length).catch(() => blob);
				}
				if (!alive.current) return;
				const url = URL.createObjectURL(blob);
				urls.current.add(url);
				const extension = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
				const clip = { id: ++count.current, name: recordingName(new Date()), blob, url, seconds: length / 1000, extension, saved: false };
				setClips((all) => [clip, ...all]);
				setStatus("idle");
				trackToolAction("voice-recorder", "complete");
			};
			for (const track of stream.getAudioTracks()) {
				track.onended = () => {
					setNote("The microphone was disconnected, so the recording stopped. What was recorded until then is kept below.");
					if (recorder.state !== "inactive") recorder.stop();
				};
			}
			let analyser: AnalyserNode | undefined;
			try {
				const context = new AudioContext();
				current.context = context;
				analyser = context.createAnalyser();
				analyser.fftSize = 2048;
				context.createMediaStreamSource(stream).connect(analyser);
				void context.resume();
			} catch {
				// The level bar is a help. The recording works without it.
			}
			recorder.start(1000);
			current.since = performance.now();
			setSeconds(0);
			setStatus("recording");
			watch(current, analyser);
			trackToolAction("voice-recorder", "start");
			// Keeps a phone from locking its screen, which would end the recording.
			navigator.wakeLock
				?.request("screen")
				.then((lock) => {
					if (session.current === current) current.lock = lock;
					else void lock.release();
				})
				.catch(() => undefined);
		} catch (reason) {
			for (const track of stream?.getTracks() ?? []) track.stop();
			if (session.current?.stream === stream && session.current) close(session.current);
			if (id !== attempt.current) return;
			setStatus("idle");
			const { name = "", message = "" } = reason instanceof Error || reason instanceof DOMException ? reason : {};
			setProblem(explainMicError(name, micContext(message)));
		}
	};

	const togglePause = () => {
		const current = session.current;
		if (!current) return;
		if (current.recorder.state === "recording") {
			current.recorder.pause();
			current.banked = elapsedMs(current);
			current.since = 0;
			setStatus("paused");
		} else if (current.recorder.state === "paused") {
			current.recorder.resume();
			current.since = performance.now();
			setStatus("recording");
		}
	};

	const stop = () => {
		const recorder = session.current?.recorder;
		if (recorder && recorder.state !== "inactive") recorder.stop();
	};

	const save = async (clip: Clip, format: Format) => {
		setError("");
		const name = `${clip.name}.${format === "original" ? clip.extension : format}`;
		let blob = clip.blob;
		if (format !== "original") {
			setConverting(`${clip.id}-${format}`);
			try {
				const file = new File([clip.blob], `${clip.name}.${clip.extension}`, { type: clip.blob.type });
				if (format === "mp3") {
					const { convertToMp3 } = await import("@/lib/audio/mp3");
					blob = (await convertToMp3(file, { rate: 0, bitrate: 128, mono: false })).blob;
				} else {
					const [{ openSound }, { encodeWavPcm16 }] = await Promise.all([import("@/lib/audio/decode"), import("@/lib/audio/joiner-utils")]);
					const sound = await openSound(file);
					blob = encodeWavPcm16(sound.channels, sound.rate);
				}
			} catch (reason) {
				setError(`${name} could not be made: ${reason instanceof Error ? reason.message : String(reason)} Save the original instead.`);
				return;
			} finally {
				setConverting("");
			}
			if (!alive.current) return;
		}
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = name;
		document.body.append(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
		setClips((all) => all.map((item) => (item.id === clip.id ? { ...item, saved: true } : item)));
		trackToolAction("voice-recorder", "download", { format });
	};

	const remove = (clip: Clip) => {
		URL.revokeObjectURL(clip.url);
		urls.current.delete(clip.url);
		setClips((all) => all.filter((item) => item.id !== clip.id));
	};

	const running = status === "recording" || status === "paused";

	return (
		<>
			<ToolPanel>
				<ToolSectionTitle icon={<Mic className="h-4 w-4" aria-hidden="true" />} title="Record" />
				<div className="flex flex-wrap items-center gap-x-6 gap-y-4">
					<p className="font-mono text-4xl font-semibold tabular-nums text-(--color-text-primary)" aria-label={`Recorded ${formatClock(running ? seconds : 0)}`}>
						{formatClock(running ? seconds : 0)}
					</p>
					<p role="status" className="text-sm text-(--color-text-secondary)">
						{status === "recording" && "Recording"}
						{status === "paused" && "Paused. Resume adds to the same recording."}
						{status === "requesting" && "Waiting for you to allow the microphone"}
						{status === "saving" && "Finishing the recording"}
						{status === "idle" && (clips.length ? "Ready for another recording" : "Ready. The browser asks for the microphone when you start.")}
					</p>
				</div>
				<div className={cn("h-3 w-full overflow-hidden bg-(--color-background-muted)", DS.radius.full)} aria-hidden="true">
					<div ref={bar} className="h-full w-0 bg-(--color-accent)" />
				</div>
				<div className="flex flex-wrap gap-3">
					{running ? (
						<>
							<Button type="button" size="lg" variant="destructive" className="min-h-12" onClick={stop}>
								<Square className="h-4 w-4" aria-hidden="true" />
								Stop
							</Button>
							<Button type="button" size="lg" variant="outline" className="min-h-12" onClick={togglePause}>
								{status === "paused" ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
								{status === "paused" ? "Resume" : "Pause"}
							</Button>
						</>
					) : (
						<Button type="button" size="lg" className="min-h-12" disabled={status !== "idle"} onClick={() => void start()}>
							{status === "idle" ? <Mic className="h-4 w-4" aria-hidden="true" /> : <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
							Start recording
						</Button>
					)}
				</div>
				{status === "recording" && silent && (
					<p className="flex items-start gap-2 text-sm text-(--color-text-warning)">
						<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
						No sound has arrived for three seconds. Check the mute switch and that the right microphone is chosen in your browser or system settings.
					</p>
				)}
				{problem && (
					<div role="alert" className={cn("space-y-2 border border-(--color-border-error) p-4 text-sm", DS.radius.lg)}>
						<p className="font-semibold text-(--color-text-error)">{problem.title}</p>
						<p className="text-(--color-text-primary)">{problem.cause}</p>
						<ol className="ml-5 list-decimal space-y-1 text-(--color-text-secondary)">
							{problem.steps.map((step) => (
								<li key={step}>{step.replace("Start mic test", "Start recording")}</li>
							))}
						</ol>
					</div>
				)}
				{error && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
				{note && <p className="text-sm text-(--color-text-warning)">{note}</p>}
				<div className="flex items-center justify-between gap-4 border-t border-(--color-border) pt-4">
					<div>
						<Label htmlFor="recorder-clean">Voice clean-up</Label>
						<p className="mt-1 text-xs text-(--color-text-secondary)">Noise suppression, echo cancellation and automatic volume. Turn it off for music and instruments.</p>
					</div>
					<Switch id="recorder-clean" aria-label="Voice clean-up" checked={clean} disabled={status !== "idle"} onCheckedChange={setClean} />
				</div>
			</ToolPanel>

			{clips.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Your recordings" subtitle="They stay in this tab only. Save what you want to keep before you close it." />
					<ul className="space-y-5">
						{clips.map((clip) => (
							<li key={clip.id} className="space-y-3">
								<div className="flex items-center justify-between gap-3">
									<p className="min-w-0 truncate text-sm font-medium text-(--color-text-primary)">
										{clip.name} <span className="font-normal text-(--color-text-secondary)">({formatClock(clip.seconds)})</span>
									</p>
									<Button type="button" size="sm" variant="ghost" className="min-h-10" aria-label={`Delete ${clip.name}`} onClick={() => remove(clip)}>
										<Trash2 className="h-4 w-4" aria-hidden="true" />
									</Button>
								</div>
								<audio controls src={clip.url} aria-label={`Play ${clip.name}`} className="w-full" />
								<div className="flex flex-wrap gap-2">
									{(["original", "mp3", "wav"] as const).map((format) => (
										<Button
											key={format}
											type="button"
											size="sm"
											variant={format === "original" ? "default" : "outline"}
											className="min-h-10"
											disabled={Boolean(converting)}
											onClick={() => void save(clip, format)}
										>
											{converting === `${clip.id}-${format}` ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
											{`Save ${format === "original" ? clip.extension.toUpperCase().replace("WEBM", "WebM") : format.toUpperCase()}`}
										</Button>
									))}
								</div>
							</li>
						))}
					</ul>
				</ToolPanel>
			)}
		</>
	);
}

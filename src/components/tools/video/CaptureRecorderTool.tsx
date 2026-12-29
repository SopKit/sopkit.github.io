"use client";

import { Download, Loader2, MonitorUp, Pause, Play, Square, Trash2, Video } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DS, ToolPanel, ToolPreviewFrame, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { trackToolAction } from "@/lib/analytics";
import { formatClock } from "@/lib/audio/recording";
import { detectPlatform, explainCameraFailure } from "@/lib/device/webcam-errors";
import { formatSize } from "@/lib/gif/video-gif";
import { cn } from "@/lib/utils";
import { type CaptureProblem, captureBitRate, captureName, explainScreenFailure } from "@/lib/video/capture";
import { formatsNote, recorderTypes, soundDelay, videoExtension } from "@/lib/video/formats";
import ChoiceField from "./ChoiceField";
import { useWritableFormats } from "./useWritableFormats";

type Status = "idle" | "asking" | "recording" | "paused" | "saving";
type Clip = { id: number; name: string; blob: Blob; url: string; text: string; saved: boolean };

interface Session {
	streams: MediaStream[];
	recorder: MediaRecorder;
	audio?: AudioContext;
	/** Milliseconds recorded before the current stretch, and when that stretch began. Pauses do not count. */
	banked: number;
	since: number;
	discard: boolean;
	lock?: WakeLockSentinel;
}

const elapsed = (session: Session) => session.banked + (session.since ? performance.now() - session.since : 0);
const stopAll = (streams: MediaStream[]) => {
	for (const stream of streams) for (const track of stream.getTracks()) track.stop();
};
const CAMERA_SIZES = [["1080", "1920 × 1080"], ["720", "1280 × 720"], ["480", "640 × 480"]] as const;

/** Records the screen or the camera until the visitor stops it. */
export default function CaptureRecorderTool({ tool }: { tool: { id?: string; slug?: string } }) {
	const screen = (tool.slug ?? tool.id) !== "webcam-recorder";
	const toolId = screen ? "screen-recorder" : "webcam-recorder";
	const [status, setStatus] = useState<Status>("idle");
	const [seconds, setSeconds] = useState(0);
	const [bytes, setBytes] = useState(0);
	const [systemSound, setSystemSound] = useState(true);
	const [mic, setMic] = useState(!screen);
	const [size, setSize] = useState("720");
	const [fps, setFps] = useState("30");
	const formats = useWritableFormats();
	const [wanted, setWanted] = useState("");
	const [problem, setProblem] = useState<CaptureProblem | null>(null);
	const [note, setNote] = useState("");
	const [clips, setClips] = useState<Clip[]>([]);
	const session = useRef<Session | null>(null);
	const attempt = useRef(0);
	const count = useRef(0);
	const urls = useRef(new Set<string>());
	const preview = useRef<HTMLVideoElement>(null);
	const container = wanted || formats?.[0]?.container || "";
	const running = status === "recording" || status === "paused";

	const close = useCallback((current: Session) => {
		stopAll(current.streams);
		void current.audio?.close();
		void current.lock?.release().catch(() => undefined);
		if (preview.current) preview.current.srcObject = null;
		if (session.current === current) session.current = null;
	}, []);

	useEffect(() => {
		const kept = urls.current, attempts = attempt;
		return () => {
			attempts.current++;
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

	const unsaved = running || clips.some((clip) => !clip.saved);
	useEffect(() => {
		if (!unsaved) return;
		const warn = (event: BeforeUnloadEvent) => event.preventDefault();
		window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, [unsaved]);

	useEffect(() => {
		if (!running) return;
		const timer = setInterval(() => {
			if (session.current) setSeconds(Math.floor(elapsed(session.current) / 1000));
		}, 250);
		return () => clearInterval(timer);
	}, [running]);

	const start = async () => {
		setProblem(null);
		setNote("");
		const platform = detectPlatform(navigator.userAgent, navigator.maxTouchPoints);
		const fail = (name: string, message = "") => setProblem(screen ? explainScreenFailure(name, message, platform) : explainCameraFailure({ name, message }, platform));
		if (!window.isSecureContext) return fail("InsecureContext");
		if (typeof (screen ? navigator.mediaDevices?.getDisplayMedia : navigator.mediaDevices?.getUserMedia) !== "function") return fail("Unsupported");
		const mine = ++attempt.current;
		const streams: MediaStream[] = [];
		let audio: AudioContext | undefined;
		setStatus("asking");
		try {
			const rate = Number(fps);
			let picture: MediaStream;
			if (screen) {
				picture = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: rate, max: rate } }, audio: systemSound });
				streams.push(picture);
				if (mic) {
					// Without a microphone the screen can still be recorded, so a refusal is only a note.
					const voice = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
					if (voice) streams.push(voice);
					else setNote("The microphone was not allowed or not found, so your voice is not in this recording.");
				}
			} else {
				const height = Number(size), width = height === 480 ? 640 : Math.round((height * 16) / 9);
				picture = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: width }, height: { ideal: height }, frameRate: { ideal: rate } }, audio: mic });
				streams.push(picture);
			}
			if (mine !== attempt.current) return stopAll(streams);
			const [camera] = picture.getVideoTracks();
			const voices = streams.flatMap((stream) => stream.getAudioTracks());
			if (screen && systemSound && !picture.getAudioTracks().length) setNote((text) => [text, "No sound came with your choice. Browsers share the sound of a tab when you tick that box in the dialog; the sound of a window or of the whole screen depends on the system."].filter(Boolean).join(" "));
			const recorded = new MediaStream([camera]);
			const type = recorderTypes(container === "MP4" ? "MP4" : "WebM", voices.length > 0)[0];
			const delay = type ? soundDelay(type) : 0;
			if (voices.length > 1 || (delay && voices.length)) {
				audio = new AudioContext();
				const mix = audio.createMediaStreamDestination();
				const entry = audio.createDelay();
				entry.delayTime.value = delay;
				entry.connect(mix);
				for (const track of voices) audio.createMediaStreamSource(new MediaStream([track])).connect(entry);
				await audio.resume();
				recorded.addTrack(mix.stream.getAudioTracks()[0]);
			} else if (voices[0]) recorded.addTrack(voices[0]);
			const { width = 1280, height = 720 } = camera.getSettings();
			const recorder = new MediaRecorder(recorded, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: captureBitRate(width, height, rate), audioBitsPerSecond: 128_000 });
			const current: Session = { streams, recorder, audio, banked: 0, since: 0, discard: false };
			session.current = current;
			const parts: Blob[] = [];
			let total = 0;
			recorder.ondataavailable = (event) => {
				if (!event.data.size) return;
				parts.push(event.data);
				total += event.data.size;
				setBytes(total);
			};
			recorder.onerror = () => setNote("The browser stopped the recording because of an error. What was recorded until then is kept below.");
			recorder.onstop = async () => {
				const length = elapsed(current);
				// The size that was really recorded. The settings of a shared screen can say something else.
				const wide = preview.current?.videoWidth || width, high = preview.current?.videoHeight || height;
				close(current);
				if (current.discard) return;
				if (!parts.length) {
					setStatus("idle");
					return setProblem({ title: "The recording came back empty", steps: ["Record for at least a second.", "If it happens again, choose the other format."] });
				}
				setStatus("saving");
				const mime = (parts[0].type || recorder.mimeType).split(";")[0];
				let blob = new Blob(parts, { type: mime });
				if (mime.endsWith("/webm")) {
					// Recorded WebM carries no length, so players show no seek bar. Write it in.
					const { fillWebmDuration } = await import("@/lib/engines/webm-duration.js");
					blob = await fillWebmDuration(blob, length).catch(() => blob);
				}
				if (current.discard) return;
				const url = URL.createObjectURL(blob);
				urls.current.add(url);
				setClips((all) => [{ id: ++count.current, name: captureName(screen ? "screen" : "webcam", new Date(), videoExtension(mime)), blob, url, text: `${formatClock(length / 1000)}, ${formatSize(blob.size)}, ${wide} × ${high}${voices.length ? "" : ", no sound"}`, saved: false }, ...all]);
				setStatus("idle");
				trackToolAction(toolId, "complete", { durationMs: Math.round(length) });
			};
			camera.onended = () => {
				if (recorder.state === "inactive") return;
				setNote(screen ? "Sharing was stopped, so the recording ended." : "The camera was disconnected, so the recording stopped. What was recorded until then is kept below.");
				recorder.stop();
			};
			if (preview.current) {
				preview.current.srcObject = picture;
				void preview.current.play().catch(() => undefined);
			}
			recorder.start(1000);
			current.since = performance.now();
			setSeconds(0);
			setBytes(0);
			setStatus("recording");
			trackToolAction(toolId, "start");
			// Keeps a phone or laptop from locking, which would end the recording.
			navigator.wakeLock?.request("screen").then((lock) => {
				if (session.current === current) current.lock = lock;
				else void lock.release();
			}).catch(() => undefined);
		} catch (reason) {
			stopAll(streams);
			void audio?.close();
			if (session.current) close(session.current);
			if (mine !== attempt.current) return;
			setStatus("idle");
			const { name = "", message = "" } = reason instanceof Error || reason instanceof DOMException ? reason : {};
			fail(name, message);
		}
	};

	const togglePause = () => {
		const current = session.current;
		if (!current) return;
		if (current.recorder.state === "recording") {
			current.recorder.pause();
			current.banked = elapsed(current);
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
	const remove = (clip: Clip) => {
		URL.revokeObjectURL(clip.url);
		urls.current.delete(clip.url);
		setClips((all) => all.filter((item) => item.id !== clip.id));
	};

	const idle = status === "idle";
	const Icon = screen ? MonitorUp : Video;

	return (
		<>
			<ToolPanel>
				<ToolSectionTitle title={screen ? "Record your screen" : "Record your camera"} />
				<ToolPreviewFrame className={cn("bg-black p-0", !running && "hidden")}>
					<video ref={preview} muted playsInline aria-label={screen ? "What is being recorded" : "Camera picture"} className={cn("mx-auto block max-h-80 max-w-full", !screen && "-scale-x-100")} />
				</ToolPreviewFrame>
				<div className="flex flex-wrap items-center gap-x-6 gap-y-3">
					<p className="font-mono text-4xl font-semibold tabular-nums text-(--color-text-primary)">{formatClock(running ? seconds : 0)}</p>
					<p role="status" className="text-sm text-(--color-text-secondary)">
						{status === "recording" && "Recording"}
						{status === "paused" && "Paused. Resume adds to the same recording."}
						{status === "asking" && (screen ? "Choose what to share in the browser dialog" : "Waiting for you to allow the camera")}
						{status === "saving" && "Finishing the recording"}
						{idle && (screen ? "Ready. The browser asks what to share when you start." : "Ready. The browser asks for the camera when you start.")}
					</p>
					{running && <p className="text-sm tabular-nums text-(--color-text-secondary)">{formatSize(bytes)} so far</p>}
				</div>
				<div className="flex flex-wrap gap-3">
					{running ? (
						<>
							<Button type="button" size="lg" variant="destructive" onClick={stop}><Square aria-hidden="true" className="h-4 w-4" />Stop</Button>
							<Button type="button" size="lg" variant="outline" onClick={togglePause}>
								{status === "paused" ? <Play aria-hidden="true" className="h-4 w-4" /> : <Pause aria-hidden="true" className="h-4 w-4" />}
								{status === "paused" ? "Resume" : "Pause"}
							</Button>
						</>
					) : (
						<Button type="button" size="lg" disabled={!idle || !formats?.length} onClick={() => void start()}>
							{idle ? <Icon aria-hidden="true" className="h-4 w-4" /> : <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />}
							Start recording
						</Button>
					)}
				</div>
				{problem && (
					<div role="alert" className={cn("space-y-2 border border-(--color-border-error) p-4 text-sm", DS.radius.lg)}>
						<p className="font-semibold text-(--color-text-error)">{problem.title}</p>
						<ol className="ml-5 list-decimal space-y-1 text-(--color-text-secondary)">
							{problem.steps.map((step) => <li key={step}>{step}</li>)}
						</ol>
					</div>
				)}
				{note && <p className="text-sm text-(--color-text-warning)">{note}</p>}
			</ToolPanel>
			<ToolPanel>
				<ToolSectionTitle title="Settings" subtitle={formats ? formatsNote(formats) : undefined} />
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
					{!screen && <ChoiceField id="capture-size" label="Picture size" value={size} onChange={setSize} options={CAMERA_SIZES} hint="The camera picks the nearest it has" disabled={!idle} />}
					<ChoiceField id="capture-fps" label="Frames per second" value={fps} onChange={setFps} options={[["15", "15"], ["30", "30"], ["60", "60"]]} disabled={!idle} />
					<ChoiceField id="capture-format" label="Format" value={container} onChange={setWanted} options={(formats ?? []).map((item) => [item.container, item.container] as const)} disabled={!idle || !formats?.length} />
				</div>
				{screen && (
					<div className="flex items-center justify-between gap-4 border-t border-(--color-border) pt-4">
						<div>
							<Label htmlFor="capture-system">Computer sound</Label>
							<p className="mt-1 text-xs text-(--color-text-secondary)">Chrome and Edge can add the sound of a tab, and on Windows of the whole computer. Tick the sound box in their dialog too.</p>
						</div>
						<Switch id="capture-system" checked={systemSound} onCheckedChange={setSystemSound} disabled={!idle} />
					</div>
				)}
				<div className="flex items-center justify-between gap-4 border-t border-(--color-border) pt-4">
					<Label htmlFor="capture-mic">Microphone</Label>
					<Switch id="capture-mic" checked={mic} onCheckedChange={setMic} disabled={!idle} />
				</div>
			</ToolPanel>
			{clips.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Your recordings" subtitle="They are kept in this tab only. Download what you need before you close it." />
					<ul className="space-y-6">
						{clips.map((clip) => (
							<li key={clip.id} className="space-y-3">
								<p className="wrap-anywhere text-sm font-medium text-(--color-text-primary)">{clip.name} <span className="font-normal text-(--color-text-secondary)">({clip.text})</span></p>
								<ToolPreviewFrame className="bg-black p-0"><video controls playsInline src={clip.url} aria-label={`Play ${clip.name}`} className="mx-auto block max-h-80 max-w-full" /></ToolPreviewFrame>
								<div className="flex flex-wrap gap-2">
									<Button asChild size="sm">
										<a href={clip.url} download={clip.name} onClick={() => { setClips((all) => all.map((item) => (item.id === clip.id ? { ...item, saved: true } : item))); trackToolAction(toolId, "download"); }}>
											<Download aria-hidden="true" className="h-4 w-4" />
											Download
										</a>
									</Button>
									<Button type="button" size="sm" variant="outline" aria-label={`Delete ${clip.name}`} onClick={() => remove(clip)}><Trash2 aria-hidden="true" className="h-4 w-4" />Delete</Button>
								</div>
							</li>
						))}
					</ul>
				</ToolPanel>
			)}
		</>
	);
}

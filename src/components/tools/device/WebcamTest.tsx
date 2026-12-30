"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, Circle, ClipboardCopy, Download, Maximize, Minimize, Ruler, Square, SwitchCamera, TriangleAlert, Video, XCircle } from "lucide-react";
import { ToolShell, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolField, DS } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useCopyFeedback } from "@/hooks/useToolStorage";
import { detectPlatform, explainCameraFailure, type CameraFailure, type CameraProblem, type Platform } from "@/lib/device/webcam-errors";
import {
	PROBE_SIZES,
	aspectRatio,
	framesPerSecond,
	lightVerdict,
	measureBrightness,
	megapixels,
	trimFrames,
	type Brightness,
	type FrameSample,
	type LightVerdict,
	type VideoSize,
} from "@/lib/device/webcam-metrics";
import { probeSize, watchFrames, type ProbeResult } from "@/lib/device/webcam-probe";

type Status = "idle" | "starting" | "live" | "failed";
type Facing = "user" | "environment";
type RowState = "ok" | "warn" | "bad" | "none";

interface Environment {
	secure: boolean;
	supported: boolean;
	platform: Platform;
}

interface Readings {
	size: VideoSize;
	fps: number | null;
	light: Brightness | null;
	/** Milliseconds since the last new frame. */
	stalledFor: number;
}

interface TrackFacts {
	label: string;
	deviceId?: string;
	facing?: Facing;
	reported: string;
	maxMode?: string;
}

const START_SIZE = { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } } as const;
const FPS_WINDOW_MS = 3000;
const STALL_MS = 2000;

const LIGHT_TEXT: Record<LightVerdict, { short: string; advice: string; state: RowState }> = {
	black: { short: "Black picture", advice: "The picture is almost black. Check for a closed privacy shutter, a lens cover or a camera key on the keyboard.", state: "bad" },
	dark: { short: "Too dark", advice: "Too dark. Put a lamp or window in front of you, behind the screen.", state: "warn" },
	backlit: { short: "Fine overall, dark centre", advice: "The middle of the picture is much darker than the edges. Move the bright window or lamp from behind you to in front of you.", state: "warn" },
	fine: { short: "Fine", advice: "The light level is fine.", state: "ok" },
	bright: { short: "Too bright", advice: "Too bright. Turn away from the window or dim the light that shines straight at the camera.", state: "warn" },
};

const size = (s: VideoSize) => `${s.width} × ${s.height}`;

function StateIcon({ state }: { state: RowState }) {
	if (state === "ok") return <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-(--color-text-success)" aria-hidden="true" />;
	if (state === "warn") return <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5 text-(--color-text-warning)" aria-hidden="true" />;
	if (state === "bad") return <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-(--color-text-error)" aria-hidden="true" />;
	return <Circle className="h-4 w-4 shrink-0 mt-0.5 text-(--color-text-secondary)" aria-hidden="true" />;
}

function CheckRow({ label, value, state, note }: { label: string; value: string; state: RowState; note?: string }) {
	return (
		<div className="flex gap-2.5 py-2.5 first:pt-0 last:pb-0">
			<StateIcon state={state} />
			<div className="min-w-0 flex-1">
				<dt className="text-xs text-(--color-text-secondary)">{label}</dt>
				<dd className="text-sm font-semibold text-(--color-text-primary) tabular-nums break-words">{value}</dd>
				{note && <dd className="text-xs text-(--color-text-secondary) mt-0.5 break-words">{note}</dd>}
			</div>
		</div>
	);
}

export default function WebcamTest() {
	const [env, setEnv] = useState<Environment | null>(null);
	const [permission, setPermission] = useState<PermissionState | "unknown">("unknown");
	const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
	const [status, setStatus] = useState<Status>("idle");
	const [problem, setProblem] = useState<CameraProblem | null>(null);
	const [facts, setFacts] = useState<TrackFacts | null>(null);
	const [readings, setReadings] = useState<Readings | null>(null);
	const [paused, setPaused] = useState(false);
	const [mirror, setMirror] = useState(true);
	const [fullScreen, setFullScreen] = useState(false);
	const [canFullScreen, setCanFullScreen] = useState(false);
	const [snapshotNote, setSnapshotNote] = useState("");
	const [probing, setProbing] = useState<string | null>(null);
	const [probe, setProbe] = useState<ProbeResult[]>([]);
	const [probeNote, setProbeNote] = useState("");
	const { copied, copy } = useCopyFeedback(2000);

	const videoRef = useRef<HTMLVideoElement>(null);
	const frameRef = useRef<HTMLDivElement>(null);
	const streamRef = useRef<MediaStream | null>(null);
	/** Increases with every start or stop, so a late getUserMedia answer can tell it is stale. */
	const attemptRef = useRef(0);
	const probeAbortRef = useRef<AbortController | null>(null);

	const refreshCameras = useCallback(async () => {
		try {
			const devices = await navigator.mediaDevices.enumerateDevices();
			setCameras(devices.filter((d) => d.kind === "videoinput"));
		} catch {
			setCameras([]);
		}
	}, []);

	// What can be checked before asking for the camera.
	useEffect(() => {
		const supported = typeof navigator.mediaDevices?.getUserMedia === "function";
		setEnv({ secure: window.isSecureContext, supported, platform: detectPlatform(navigator.userAgent, navigator.maxTouchPoints) });
		const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
		setCanFullScreen(Boolean(document.fullscreenEnabled || video?.webkitEnterFullscreen));

		let status: PermissionStatus | null = null;
		let cancelled = false;
		const onPermission = () => status && setPermission(status.state);
		navigator.permissions
			?.query({ name: "camera" as PermissionName })
			.then((s) => {
				if (cancelled) return;
				status = s;
				setPermission(s.state);
				s.addEventListener("change", onPermission);
			})
			.catch(() => {});

		if (supported) {
			void refreshCameras();
			navigator.mediaDevices.addEventListener?.("devicechange", refreshCameras);
		}
		const onFullScreen = () => setFullScreen(document.fullscreenElement !== null && document.fullscreenElement === frameRef.current);
		document.addEventListener("fullscreenchange", onFullScreen);
		return () => {
			cancelled = true;
			status?.removeEventListener("change", onPermission);
			navigator.mediaDevices?.removeEventListener?.("devicechange", refreshCameras);
			document.removeEventListener("fullscreenchange", onFullScreen);
		};
	}, [refreshCameras]);

	const release = useCallback(() => {
		attemptRef.current++;
		probeAbortRef.current?.abort();
		probeAbortRef.current = null;
		streamRef.current?.getTracks().forEach((t) => t.stop());
		streamRef.current = null;
		if (videoRef.current) videoRef.current.srcObject = null;
	}, []);

	useEffect(() => release, [release]);

	const fail = useCallback((failure: CameraFailure) => {
		setProblem(explainCameraFailure(failure, detectPlatform(navigator.userAgent, navigator.maxTouchPoints)));
		setStatus("failed");
		setFacts(null);
		setReadings(null);
	}, []);

	const start = useCallback(
		async (choice: { deviceId?: string; facing?: Facing } = {}) => {
			release();
			const attempt = attemptRef.current;
			setProblem(null);
			setSnapshotNote("");
			setProbe([]);
			setProbeNote("");
			setProbing(null);
			setPaused(false);
			setReadings(null);
			if (!window.isSecureContext) return fail({ name: "InsecureContext" });
			if (typeof navigator.mediaDevices?.getUserMedia !== "function") return fail({ name: "Unsupported" });
			setStatus("starting");

			const video: MediaTrackConstraints = { ...START_SIZE };
			if (choice.deviceId) video.deviceId = { exact: choice.deviceId };
			else if (choice.facing) video.facingMode = { exact: choice.facing };

			let stream: MediaStream;
			try {
				stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
			} catch (error) {
				if (attempt !== attemptRef.current) return;
				const e = error as { name?: string; message?: string; constraint?: string };
				void refreshCameras();
				return fail({ name: e.name ?? "Error", message: e.message, constraint: e.constraint });
			}
			// Stopped, switched or left the page while the prompt was open.
			if (attempt !== attemptRef.current || !videoRef.current) {
				stream.getTracks().forEach((t) => t.stop());
				return;
			}

			streamRef.current = stream;
			const track = stream.getVideoTracks()[0];
			const settings = track.getSettings();
			const caps = track.getCapabilities?.();
			const facing = settings.facingMode === "user" || settings.facingMode === "environment" ? settings.facingMode : undefined;
			track.addEventListener("ended", () => {
				if (attempt !== attemptRef.current) return;
				release();
				setStatus("failed");
				setFacts(null);
				setReadings(null);
				setProblem({
					title: "The camera was disconnected",
					cause: "The picture was running and then the camera went away. It was unplugged, switched off, or its permission was withdrawn.",
					steps: ["Check the cable or the camera switch.", "Press Try again."],
				});
				void refreshCameras();
			});
			track.addEventListener("mute", () => attempt === attemptRef.current && setPaused(true));
			track.addEventListener("unmute", () => attempt === attemptRef.current && setPaused(false));

			setFacts({
				label: track.label || "Camera",
				deviceId: settings.deviceId,
				facing,
				reported: settings.width && settings.height ? `${settings.width} × ${settings.height}${settings.frameRate ? ` at ${Math.round(settings.frameRate)} fps` : ""}` : "",
				maxMode:
					caps?.width?.max && caps?.height?.max
						? `${caps.width.max} × ${caps.height.max}${caps.frameRate?.max ? `, ${Math.round(caps.frameRate.max)} fps` : ""}`
						: undefined,
			});
			// A back camera shown mirrored makes text unreadable and panning feel reversed.
			setMirror(facing !== "environment");
			videoRef.current.srcObject = stream;
			try {
				await videoRef.current.play();
			} catch {
				// autoPlay and muted are set; a rejected play() here means the source changed.
			}
			if (attempt !== attemptRef.current) return;
			setStatus("live");
			void refreshCameras();
		},
		[fail, refreshCameras, release],
	);

	const stop = useCallback(() => {
		release();
		if (document.fullscreenElement) void document.exitFullscreen();
		setStatus("idle");
		setFacts(null);
		setReadings(null);
		setProbing(null);
		setPaused(false);
	}, [release]);

	// Measure while live: frames as they arrive, everything else twice a second.
	useEffect(() => {
		const video = videoRef.current;
		if (status !== "live" || !video) return;
		let samples: FrameSample[] = [];
		let lastFrameAt = performance.now();
		const lights: number[][] = [];
		const stopFrames = watchFrames(video, (s) => {
			samples.push(s);
			lastFrameAt = performance.now();
		});
		const canvas = document.createElement("canvas");
		canvas.width = 64;
		canvas.height = 36;
		const ctx = canvas.getContext("2d", { willReadFrequently: true });

		const timer = window.setInterval(() => {
			// A hidden tab gets no frames; that is not a fault of the camera.
			if (document.hidden) {
				samples = [];
				lastFrameAt = performance.now();
				return;
			}
			if (video.videoWidth === 0) return;
			const now = performance.now();
			samples = trimFrames(samples, now, FPS_WINDOW_MS);
			let light: Brightness | null = null;
			if (ctx) {
				ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
				light = measureBrightness(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
			}
			if (light) {
				// Two seconds of smoothing keeps the verdict from flickering.
				lights.push([light.average, light.centre, light.surround, light.blownOut]);
				if (lights.length > 4) lights.shift();
				const mean = (i: number) => lights.reduce((sum, l) => sum + l[i], 0) / lights.length;
				light = { average: mean(0), centre: mean(1), surround: mean(2), blownOut: mean(3) };
			}
			setReadings({
				size: { width: video.videoWidth, height: video.videoHeight },
				fps: stopFrames ? framesPerSecond(samples) : null,
				light,
				stalledFor: stopFrames ? now - lastFrameAt : 0,
			});
		}, 500);
		return () => {
			stopFrames?.();
			window.clearInterval(timer);
		};
	}, [status, facts?.deviceId]);

	const runProbe = useCallback(async () => {
		const track = streamRef.current?.getVideoTracks()[0];
		const video = videoRef.current;
		if (!track || !video) return;
		const abort = new AbortController();
		probeAbortRef.current = abort;
		setProbe([]);
		setProbeNote("");
		const results: ProbeResult[] = [];
		let failed = "";
		for (const asked of PROBE_SIZES) {
			if (abort.signal.aborted) return;
			setProbing(asked.label);
			try {
				results.push(await probeSize(track, video, asked, abort.signal));
			} catch (error) {
				failed = `The browser stopped the test at ${asked.label}: ${(error as Error).message || "no reason given"}.`;
				break;
			}
			if (abort.signal.aborted) return;
			setProbe([...results]);
		}
		try {
			await track.applyConstraints({ ...START_SIZE });
		} catch {
			// The preview stays at the last size that worked.
		}
		if (abort.signal.aborted) return;
		setProbing(null);
		const best = results.filter((r) => r.delivered && r.match !== "different").pop();
		setProbeNote(failed || (best?.delivered ? `Largest size delivered: ${size(best.delivered)}.` : "The camera accepted none of these sizes. It may only offer its own unusual ones."));
	}, []);

	const takeSnapshot = useCallback(() => {
		const video = videoRef.current;
		if (!video || video.videoWidth === 0) return;
		const canvas = document.createElement("canvas");
		canvas.width = video.videoWidth;
		canvas.height = video.videoHeight;
		canvas.getContext("2d")?.drawImage(video, 0, 0);
		canvas.toBlob((blob) => {
			if (!blob) {
				setSnapshotNote("The browser could not save this frame. Try again.");
				return;
			}
			const name = `webcam-test-${canvas.width}x${canvas.height}.png`;
			const url = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = name;
			document.body.append(link);
			link.click();
			link.remove();
			window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
			setSnapshotNote(`Saved ${name} at full size, not mirrored.`);
		}, "image/png");
	}, []);

	const toggleFullScreen = useCallback(() => {
		if (document.fullscreenElement) {
			void document.exitFullscreen();
			return;
		}
		const frame = frameRef.current;
		const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
		if (frame?.requestFullscreen) frame.requestFullscreen().catch(() => video?.webkitEnterFullscreen?.());
		else video?.webkitEnterFullscreen?.();
	}, []);

	const live = status === "live";
	const stalled = live && !probing && (paused || (readings?.stalledFor ?? 0) > STALL_MS);
	const verdict = live && readings?.light ? lightVerdict(readings.light) : null;
	const named = cameras.filter((c) => c.deviceId);
	const selectedId = facts?.deviceId && named.some((c) => c.deviceId === facts.deviceId) ? facts.deviceId : undefined;

	const permissionRow: { value: string; state: RowState; note?: string } = live
		? { value: "Allowed", state: "ok" }
		: permission === "granted"
			? { value: "Allowed", state: "ok" }
			: permission === "denied"
				? { value: "Blocked for this site", state: "bad", note: "Open the site controls beside the address and set Camera to Allow." }
				: permission === "prompt"
					? { value: "Your browser will ask", state: "none" }
					: { value: "Known once you start", state: "none" };

	const summary = !live
		? ""
		: probing
			? "Changing the camera through five sizes. The preview may blink."
			: stalled
				? "The camera is on but no new picture is arriving. Another program may have taken it over; stop the camera and start it again."
				: readings && verdict === "black"
					? `The camera is on, but ${LIGHT_TEXT.black.advice.charAt(0).toLowerCase()}${LIGHT_TEXT.black.advice.slice(1)}`
					: readings
						? `Your camera works. ${facts?.label ?? "It"} is sending a ${size(readings.size)} picture.${verdict && verdict !== "fine" ? ` ${LIGHT_TEXT[verdict].advice}` : ""}`
						: "The camera is on. Measuring.";

	const report = () =>
		[
			`Camera: ${facts?.label ?? "unknown"}`,
			readings && `Picture size: ${size(readings.size)} (${aspectRatio(readings.size)})`,
			readings?.fps && `Measured frame rate: ${readings.fps.toFixed(1)} fps`,
			facts?.reported && `Browser reports: ${facts.reported}`,
			facts?.maxMode && `Camera claims up to: ${facts.maxMode}`,
			readings?.light && verdict && `Brightness: ${Math.round(readings.light.average)}% (${LIGHT_TEXT[verdict].short})`,
			...probe.map((r) => `${r.asked.label} ${size(r.asked)}: ${r.delivered ? `${size(r.delivered)}${r.fps ? ` at ${r.fps.toFixed(1)} fps` : ""}` : "not offered"}`),
			typeof navigator !== "undefined" && `Browser: ${navigator.userAgent}`,
		]
			.filter(Boolean)
			.join("\n");

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div
							ref={frameRef}
							className={`relative w-full overflow-hidden bg-black ${fullScreen ? "h-full" : `aspect-video ${DS.radius.lg}`}`}
						>
							<video
								ref={videoRef}
								autoPlay
								muted
								playsInline
								aria-label="Live camera preview"
								className={`absolute inset-0 h-full w-full object-contain ${live || status === "starting" ? "" : "invisible"}`}
								style={mirror ? { transform: "scaleX(-1)" } : undefined}
							/>
							{!live && (
								<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-white">
									<Video className="h-8 w-8 opacity-80" aria-hidden="true" />
									<p className="text-sm text-white">
										{status === "starting" ? "Waiting for the camera. Choose Allow if your browser asks." : status === "failed" ? "No picture. The reason is below." : "Your picture appears here."}
									</p>
								</div>
							)}
							{fullScreen && (
								<div className={`absolute right-3 top-3 bg-(--color-background-card) ${DS.radius.lg}`}>
									<Button type="button" variant="secondary" size="sm" onClick={toggleFullScreen}>
										<Minimize className="h-4 w-4" aria-hidden="true" /> Exit full screen
									</Button>
								</div>
							)}
						</div>

						<div className="flex flex-wrap items-center gap-2">
							{live ? (
								<>
									<Button type="button" variant="secondary" onClick={stop}>
										<Square className="h-4 w-4" aria-hidden="true" /> Stop camera
									</Button>
									<Button type="button" variant="secondary" onClick={takeSnapshot} disabled={!readings}>
										<Download className="h-4 w-4" aria-hidden="true" /> Save snapshot
									</Button>
									{canFullScreen && (
										<Button type="button" variant="secondary" onClick={toggleFullScreen}>
											<Maximize className="h-4 w-4" aria-hidden="true" /> Full screen
										</Button>
									)}
									{facts?.facing && cameras.length > 1 && (
										<Button type="button" variant="secondary" onClick={() => start({ facing: facts.facing === "user" ? "environment" : "user" })}>
											<SwitchCamera className="h-4 w-4" aria-hidden="true" /> {facts.facing === "user" ? "Use back camera" : "Use front camera"}
										</Button>
									)}
								</>
							) : (
								<Button type="button" size="lg" onClick={() => start()} disabled={status === "starting"}>
									<Camera className="h-4 w-4" aria-hidden="true" /> {status === "starting" ? "Starting camera" : status === "failed" ? "Try again" : "Start camera"}
								</Button>
							)}
						</div>

						{live && (
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
								<ToolField label="Camera" fieldId="webcam-test-camera">
									<Select value={selectedId} onValueChange={(deviceId) => start({ deviceId })}>
										<SelectTrigger id="webcam-test-camera" className="w-full h-11">
											<SelectValue placeholder={facts?.label ?? "Camera"} />
										</SelectTrigger>
										<SelectContent>
											{named.map((c, i) => (
												<SelectItem key={c.deviceId} value={c.deviceId}>
													{c.label || `Camera ${i + 1}`}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</ToolField>
								<div className="flex items-center gap-3 min-h-11">
									<Switch id="webcam-test-mirror" checked={mirror} onCheckedChange={setMirror} aria-label="Mirror preview" />
									<Label htmlFor="webcam-test-mirror">Mirror preview</Label>
								</div>
							</div>
						)}

						<p role="status" className={`text-sm ${summary ? "" : "sr-only"}`}>
							{summary}
						</p>
						{snapshotNote && live && (
							<p role="status" className="text-xs text-(--color-text-secondary) break-words">
								{snapshotNote}
							</p>
						)}
						{problem && (
							<div role="alert" className="space-y-2">
								<p className="text-sm font-semibold text-(--color-text-error)">{problem.title}</p>
								<p className="text-sm">{problem.cause}</p>
								<ol className="list-decimal pl-5 space-y-1.5 text-sm">
									{problem.steps.map((step) => (
										<li key={step}>{step}</li>
									))}
								</ol>
							</div>
						)}
						{status === "idle" && (
							<p className="text-xs text-(--color-text-secondary) leading-relaxed">
								The test asks for the camera only, never the microphone. The picture is shown on this page and goes nowhere else.
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Camera checks" />
						<dl className="divide-y divide-(--color-border)">
							<CheckRow
								label="Browser"
								value={!env ? "Checking" : !env.secure ? "Page is not secure" : env.supported ? "Can use a camera" : "No camera support"}
								state={!env ? "none" : env.secure && env.supported ? "ok" : "bad"}
							/>
							<CheckRow
								label="Camera found"
								value={
									live
										? (facts?.label ?? "Yes")
										: !env
											? "Checking"
											: named.length > 0
												? `${named.length} ${named.length === 1 ? "camera" : "cameras"}`
												: cameras.length > 0
													? "At least one"
													: "None seen yet"
								}
								note={live && cameras.length > 1 ? `${cameras.length} cameras connected` : undefined}
								state={live || cameras.length > 0 ? "ok" : "none"}
							/>
							<CheckRow label="Permission" {...permissionRow} />
							<CheckRow
								label="Actual resolution"
								value={readings ? size(readings.size) : "Not measured yet"}
								note={
									readings
										? `${aspectRatio(readings.size)}, ${megapixels(readings.size).toFixed(1)} megapixels${Math.min(readings.size.width, readings.size.height) < 720 ? ", below HD" : ""}${facts?.maxMode ? `. Camera claims up to ${facts.maxMode}` : ""}`
										: undefined
								}
								state={readings ? (Math.min(readings.size.width, readings.size.height) >= 720 ? "ok" : "warn") : "none"}
							/>
							<CheckRow
								label="Measured frame rate"
								value={
									!readings
										? "Not measured yet"
										: probing
											? "See the resolution test"
											: stalled
												? "Picture has stopped"
												: readings.fps
													? `${readings.fps.toFixed(1)} fps`
													: "Not measurable in this browser"
								}
								note={
									readings && !stalled && !probing && readings.fps
										? readings.fps < 20
											? "Low. Cameras slow down in dim light; add light and watch this figure."
											: "Counted from frames shown in the last 3 seconds"
										: undefined
								}
								state={!readings || probing ? "none" : stalled ? "bad" : readings.fps ? (readings.fps < 20 ? "warn" : "ok") : "none"}
							/>
							<CheckRow
								label="Average brightness"
								value={readings?.light && verdict ? `${Math.round(readings.light.average)}% · ${LIGHT_TEXT[verdict].short}` : "Not measured yet"}
								note={readings?.light ? `Centre ${Math.round(readings.light.centre)}%, edges ${Math.round(readings.light.surround)}%` : undefined}
								state={verdict ? LIGHT_TEXT[verdict].state : "none"}
							/>
						</dl>
						{live && readings && (
							<Button type="button" variant="secondary" size="sm" onClick={() => copy(report())}>
								<ClipboardCopy className="h-4 w-4" aria-hidden="true" /> {copied ? "Copied" : "Copy report"}
							</Button>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			<ToolPanel>
				<ToolSectionTitle
					icon={<Ruler className="h-4 w-4" aria-hidden="true" />}
					title="Resolution test"
					subtitle="Asks the camera for five common sizes in turn, then measures the frames that arrive. Takes about ten seconds."
				/>
				<div className="overflow-x-auto">
					<table className="w-full text-sm">
						<thead>
							<tr className="text-left text-(--color-text-secondary)">
								<th scope="col" className="py-2 pr-4 font-medium">Asked for</th>
								<th scope="col" className="py-2 pr-4 font-medium">Delivered</th>
								<th scope="col" className="py-2 font-medium">Frame rate</th>
							</tr>
						</thead>
						<tbody>
							{PROBE_SIZES.map((asked) => {
								const result = probe.find((r) => r.asked.label === asked.label);
								return (
									<tr key={asked.label} className="border-t border-(--color-border)">
										<th scope="row" className="py-2 pr-4 text-left font-normal">
											<span className="block">{asked.label}</span>
											<span className="block text-xs text-(--color-text-secondary) tabular-nums">{size(asked)}</span>
										</th>
										<td className="py-2 pr-4 tabular-nums">
											{probing === asked.label ? (
												"Testing"
											) : !result ? (
												<span className="text-(--color-text-secondary)">Not tested</span>
											) : (
												<span className="inline-flex items-start gap-1.5">
													<StateIcon state={result.match === "refused" ? "none" : result.match === "different" ? "warn" : "ok"} />
													<span>{result.delivered ? `${size(result.delivered)}${result.match === "different" ? " instead" : ""}` : "Not offered"}</span>
												</span>
											)}
										</td>
										<td className="py-2 tabular-nums">{result?.fps ? `${result.fps.toFixed(1)} fps` : "–"}</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
				<div className="flex flex-wrap items-center gap-3">
					<Button type="button" variant="secondary" onClick={runProbe} disabled={!live || probing !== null}>
						{probing ? `Testing ${probing}` : "Run resolution test"}
					</Button>
					<p role="status" className="text-sm">
						{probeNote || (!live ? "Start the camera first." : "")}
					</p>
				</div>
			</ToolPanel>
		</ToolShell>
	);
}

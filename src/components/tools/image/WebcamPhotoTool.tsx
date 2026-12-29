"use client";

import { Camera, CameraOff, Download, Loader2, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { trackToolAction } from "@/lib/analytics";
import { type CameraFailure, type CameraProblem, detectPlatform, explainCameraFailure } from "@/lib/device/webcam-errors";
import { saveBlob } from "@/lib/image/print-render";
import ChoiceField from "../video/ChoiceField";

const TOOL_ID = "webcam-photo";
const SIZES = [
	["best", "Largest the camera offers"],
	["1080", "Up to 1920 × 1080"],
	["720", "Up to 1280 × 720"],
	["480", "Up to 640 × 480"],
] as const;
const DELAYS = [
	["0", "None"],
	["3", "3 seconds"],
	["5", "5 seconds"],
	["10", "10 seconds"],
] as const;
const FORMATS = [
	["image/png", "PNG"],
	["image/jpeg", "JPG"],
	["image/webp", "WebP"],
] as const;

type Status = "off" | "starting" | "on";
interface Photo {
	id: number;
	url: string;
	blob: Blob;
	name: string;
	width: number;
	height: number;
}

const formatSize = (bytes: number) => (bytes < 1_048_576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1_048_576).toFixed(1)} MB`);

export default function WebcamPhotoTool() {
	const [status, setStatus] = useState<Status>("off");
	const [problem, setProblem] = useState<CameraProblem | null>(null);
	const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
	const [camera, setCamera] = useState("");
	const [size, setSize] = useState("best");
	const [delay, setDelay] = useState("3");
	const [format, setFormat] = useState<string>("image/png");
	const [mirror, setMirror] = useState(false);
	const [live, setLive] = useState("");
	const [count, setCount] = useState(0);
	const [photos, setPhotos] = useState<Photo[]>([]);
	const [message, setMessage] = useState("");
	const video = useRef<HTMLVideoElement>(null);
	const stream = useRef<MediaStream | null>(null);
	/** Goes up with every start and stop, so a late answer from the camera is thrown away. */
	const attempt = useRef(0);
	const ticking = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
	const urls = useRef(new Set<string>());
	const taken = useRef(0);

	const stop = useCallback(() => {
		attempt.current++;
		clearInterval(ticking.current);
		for (const track of stream.current?.getTracks() ?? []) track.stop();
		stream.current = null;
		if (video.current) video.current.srcObject = null;
		setCount(0);
		setLive("");
		setStatus("off");
	}, []);

	useEffect(() => {
		const made = urls.current;
		return () => {
			attempt.current++;
			clearInterval(ticking.current);
			for (const track of stream.current?.getTracks() ?? []) track.stop();
			for (const url of made) URL.revokeObjectURL(url);
			made.clear();
		};
	}, []);

	const start = async (wantedCamera = camera, wantedSize = size) => {
		stop();
		setProblem(null);
		setMessage("");
		const mine = attempt.current;
		const fail = (failure: CameraFailure) => {
			if (mine !== attempt.current) return;
			stop();
			setProblem(explainCameraFailure(failure, detectPlatform(navigator.userAgent, navigator.maxTouchPoints)));
		};
		if (!window.isSecureContext) return fail({ name: "InsecureContext" });
		if (typeof navigator.mediaDevices?.getUserMedia !== "function") return fail({ name: "Unsupported" });
		setStatus("starting");
		const height = wantedSize === "best" ? 2160 : Number(wantedSize);
		const width = wantedSize === "480" ? 640 : Math.round((height * 16) / 9);
		const constraints: MediaTrackConstraints = { width: { ideal: width }, height: { ideal: height } };
		if (wantedCamera) constraints.deviceId = { exact: wantedCamera };
		let opened: MediaStream;
		try {
			opened = await navigator.mediaDevices.getUserMedia({ video: constraints, audio: false });
		} catch (reason) {
			const failure = reason as DOMException & { constraint?: string };
			return fail({ name: failure.name, message: failure.message, constraint: failure.constraint });
		}
		if (mine !== attempt.current) {
			for (const track of opened.getTracks()) track.stop();
			return;
		}
		stream.current = opened;
		const [track] = opened.getVideoTracks();
		track.addEventListener("ended", () => fail({ name: "AbortError" }));
		if (video.current) {
			video.current.srcObject = opened;
			await video.current.play().catch(() => {});
		}
		if (mine !== attempt.current) return;
		setCamera(track.getSettings().deviceId ?? wantedCamera);
		setStatus("on");
		// Names are only given after permission.
		const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
		if (mine !== attempt.current) return;
		setCameras(devices.filter((device) => device.kind === "videoinput" && device.deviceId).map((device, index) => ({ id: device.deviceId, label: device.label || `Camera ${index + 1}` })));
	};

	const capture = async () => {
		const source = video.current;
		if (!source?.videoWidth) return;
		const canvas = document.createElement("canvas");
		canvas.width = source.videoWidth;
		canvas.height = source.videoHeight;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		if (mirror) {
			ctx.translate(canvas.width, 0);
			ctx.scale(-1, 1);
		}
		ctx.drawImage(source, 0, 0);
		const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, format, 0.92));
		if (!blob) return setMessage("The browser could not save the picture. Choose another format.");
		const url = URL.createObjectURL(blob);
		urls.current.add(url);
		const id = ++taken.current;
		// A browser that cannot write WebP hands back a PNG, so the name follows the data.
		const extension = blob.type === "image/jpeg" ? "jpg" : blob.type.replace("image/", "");
		setPhotos((old) => [{ id, url, blob, name: `webcam-photo-${id}.${extension}`, width: canvas.width, height: canvas.height }, ...old]);
		setMessage(`Photo ${id} taken, ${canvas.width} by ${canvas.height} pixels.`);
		trackToolAction(TOOL_ID, "complete");
	};

	const shoot = () => {
		const seconds = Number(delay);
		if (seconds === 0) return void capture();
		setCount(seconds);
		let left = seconds;
		clearInterval(ticking.current);
		ticking.current = setInterval(() => {
			left--;
			setCount(left);
			if (left > 0) return;
			clearInterval(ticking.current);
			void capture();
		}, 1000);
	};

	const cancelCount = () => {
		clearInterval(ticking.current);
		setCount(0);
	};

	const remove = (photo: Photo) => {
		URL.revokeObjectURL(photo.url);
		urls.current.delete(photo.url);
		setPhotos((old) => old.filter((item) => item.id !== photo.id));
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<div className="flex flex-wrap items-center justify-between gap-2">
							<ToolSectionTitle title="Camera" />
							<span className="text-xs text-(--color-text-secondary)">{status === "on" ? live : "Off"}</span>
						</div>
						<ToolPreviewFrame className="relative flex aspect-video items-center justify-center overflow-hidden bg-black">
							<video
								ref={video}
								muted
								playsInline
								aria-label="Live picture from your camera"
								onResize={(event) => setLive(`${event.currentTarget.videoWidth} × ${event.currentTarget.videoHeight} px`)}
								onLoadedMetadata={(event) => setLive(`${event.currentTarget.videoWidth} × ${event.currentTarget.videoHeight} px`)}
								className={`h-full w-full object-contain ${mirror ? "-scale-x-100" : ""} ${status === "on" ? "" : "invisible"}`}
							/>
							{status !== "on" && (
								<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
									<Button type="button" size="lg" disabled={status === "starting"} onClick={() => void start()}>
										{status === "starting" ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <Camera aria-hidden="true" className="h-4 w-4" />}
										{status === "starting" ? "Waiting for the camera" : problem ? "Try again" : "Turn on camera"}
									</Button>
									<p className="max-w-xs text-sm text-neutral-300">Your browser will ask for permission. The picture stays on this device.</p>
								</div>
							)}
							{count > 0 && (
								<div aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-8xl font-bold text-white [text-shadow:0_2px_16px_#000]">
									{count}
								</div>
							)}
						</ToolPreviewFrame>
						<div role="status" className="sr-only">
							{count > 0 ? `${count}` : message}
						</div>
						<div className="flex flex-wrap gap-2">
							{count > 0 ? (
								<Button type="button" variant="outline" onClick={cancelCount}>
									Cancel countdown
								</Button>
							) : (
								<Button type="button" disabled={status !== "on"} onClick={shoot}>
									<Camera aria-hidden="true" className="h-4 w-4" />
									Take photo
								</Button>
							)}
							{status === "on" && (
								<Button type="button" variant="outline" onClick={stop}>
									<CameraOff aria-hidden="true" className="h-4 w-4" />
									Turn off camera
								</Button>
							)}
						</div>
					</ToolPanel>

					{problem && (
						<div role="alert" className="space-y-2 rounded-(--radius-container) border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
							<p className="font-semibold text-destructive">{problem.title}</p>
							<p>{problem.cause}</p>
							<ol className="list-decimal space-y-1 pl-5">
								{problem.steps.map((step) => (
									<li key={step}>{step}</li>
								))}
							</ol>
						</div>
					)}
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle title="Settings" />
						{cameras.length > 1 && (
							<ChoiceField
								id="cam-device"
								label="Camera"
								value={camera}
								onChange={(value) => {
									setCamera(value);
									if (status === "on") void start(value);
								}}
								options={cameras.map((item) => [item.id, item.label] as const)}
							/>
						)}
						<ChoiceField id="cam-delay" label="Countdown" value={delay} onChange={setDelay} options={DELAYS} />
						<ChoiceField
							id="cam-size"
							label="Picture size"
							value={size}
							onChange={(value) => {
								setSize(value);
								if (status === "on") void start(camera, value);
							}}
							options={SIZES}
						/>
						<ChoiceField id="cam-format" label="File format" value={format} onChange={setFormat} options={FORMATS} />
						<div className="flex items-center justify-between gap-3">
							<Label htmlFor="cam-mirror">Mirror the picture</Label>
							<Switch id="cam-mirror" checked={mirror} onCheckedChange={setMirror} />
						</div>
						<p className="text-xs text-(--color-text-secondary)">Off shows you as others see you, so writing reads the right way round.</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>

			{photos.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle title="Your photos" subtitle="They are gone when you close this page, so download the ones you want." />
					<ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{photos.map((photo) => (
							<li key={photo.id} className="space-y-2">
								<ToolPreviewFrame className="flex justify-center overflow-hidden">
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img src={photo.url} alt={`Photo ${photo.id}`} className="max-h-64 max-w-full object-contain" />
								</ToolPreviewFrame>
								<p className="text-xs text-(--color-text-secondary)">{`${photo.name}, ${photo.width} × ${photo.height} px, ${formatSize(photo.blob.size)}`}</p>
								<div className="flex gap-2">
									<Button
										type="button"
										size="sm"
										onClick={() => {
											saveBlob(photo.blob, photo.name);
											trackToolAction(TOOL_ID, "download");
										}}
									>
										<Download aria-hidden="true" className="h-4 w-4" />
										Download
									</Button>
									<Button type="button" size="sm" variant="outline" aria-label={`Delete photo ${photo.id}`} onClick={() => remove(photo)}>
										<Trash2 aria-hidden="true" className="h-4 w-4" />
										Delete
									</Button>
								</div>
							</li>
						))}
					</ul>
				</ToolPanel>
			)}
		</ToolShell>
	);
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Copy, ExternalLink, History, ScanLine, SwitchCamera } from "lucide-react";
import { ToolShell, ToolPanel, ToolSectionTitle, ToolDropzone, ToolModeTabs, DS } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { safeExternalHref } from "@/lib/safe-external-url";
import { detectPlatform, explainCameraFailure, type CameraProblem } from "@/lib/device/webcam-errors";
import { describeQr, parseHistory, scanPasses, stretchContrast } from "@/lib/utilities/qr-read";
import { useCopyFeedback } from "@/hooks/useToolStorage";

const HISTORY_KEY = "qr_history";
const MAX_CODES = 8;
const FRAME_GAP_MS = 180;

type Decoder = typeof import("jsqr").default;
type Source = "image" | "camera";
interface Box {
	width: number;
	height: number;
}

function drawScaled(source: CanvasImageSource, from: Box, maxSide: number): CanvasRenderingContext2D | null {
	const scale = maxSide / Math.max(from.width, from.height);
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(from.width * scale));
	canvas.height = Math.max(1, Math.round(from.height * scale));
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) return null;
	// A see-through PNG would otherwise read as black on black.
	context.fillStyle = "#ffffff";
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.drawImage(source, 0, 0, canvas.width, canvas.height);
	return context;
}

/** Every code found in one copy of the picture. Each hit is painted over so the next one can be seen. */
function decodeCanvas(jsQR: Decoder, context: CanvasRenderingContext2D, stretch: boolean): string[] {
	const { width, height } = context.canvas;
	const found: string[] = [];
	while (found.length < MAX_CODES) {
		const pixels = context.getImageData(0, 0, width, height);
		if (stretch && !stretchContrast(pixels.data)) break;
		const code = jsQR(pixels.data, width, height);
		if (!code) break;
		if (code.data && !found.includes(code.data)) found.push(code.data);
		const corners = [code.location.topLeftCorner, code.location.topRightCorner, code.location.bottomRightCorner, code.location.bottomLeftCorner];
		context.fillStyle = "#ffffff";
		context.beginPath();
		corners.forEach((corner, index) => (index === 0 ? context.moveTo(corner.x, corner.y) : context.lineTo(corner.x, corner.y)));
		context.closePath();
		context.fill();
	}
	return found;
}

function loadImage(file: File): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const image = new Image();
		image.onload = () => {
			URL.revokeObjectURL(url);
			resolve(image);
		};
		image.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error("unreadable"));
		};
		image.src = url;
	});
}

export default function QrReaderPremium() {
	const [source, setSource] = useState<Source>("image");
	const [results, setResults] = useState<string[]>([]);
	const [status, setStatus] = useState("");
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	const [history, setHistory] = useState<string[]>([]);
	const [cameraOn, setCameraOn] = useState(false);
	const [cameraCount, setCameraCount] = useState(0);
	const [problem, setProblem] = useState<CameraProblem | null>(null);
	const [copiedText, setCopiedText] = useState("");
	const { copied, copy } = useCopyFeedback(2000);

	const videoRef = useRef<HTMLVideoElement>(null);
	const streamRef = useRef<MediaStream | null>(null);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	/** Goes up with every scan, start and stop, so late answers can tell they are stale. */
	const attemptRef = useRef(0);
	const facingRef = useRef<"environment" | "user">("environment");

	useEffect(() => {
		try {
			setHistory(parseHistory(localStorage.getItem(HISTORY_KEY)));
		} catch {
			// Storage can be switched off; the reader works without it.
		}
	}, []);

	const remember = useCallback((found: string[]) => {
		setHistory((previous) => {
			const next = [...found, ...previous.filter((item) => !found.includes(item))].slice(0, 10);
			try {
				localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
			} catch {
				// Same: keep the list for this visit only.
			}
			return next;
		});
	}, []);

	const showResults = useCallback(
		(found: string[]) => {
			setResults(found);
			setError("");
			setStatus(found.length === 1 ? "1 QR code read." : `${found.length} QR codes read.`);
			remember(found);
		},
		[remember],
	);

	const stopCamera = useCallback(() => {
		attemptRef.current++;
		if (timerRef.current) clearTimeout(timerRef.current);
		timerRef.current = null;
		streamRef.current?.getTracks().forEach((track) => track.stop());
		streamRef.current = null;
		if (videoRef.current) videoRef.current.srcObject = null;
		setCameraOn(false);
	}, []);

	useEffect(
		() => () => {
			attemptRef.current++;
			if (timerRef.current) clearTimeout(timerRef.current);
			streamRef.current?.getTracks().forEach((track) => track.stop());
		},
		[],
	);

	const readFile = async (file: File | undefined) => {
		if (!file) return;
		const attempt = ++attemptRef.current;
		setBusy(true);
		setError("");
		setResults([]);
		setStatus(`Reading ${file.name || "the pasted image"}…`);
		const finish = (message: string) => {
			if (attempt !== attemptRef.current) return;
			setBusy(false);
			setStatus("");
			setError(message);
		};
		let image: HTMLImageElement;
		try {
			image = await loadImage(file);
		} catch {
			return finish(
				/\.hei[cf]$/i.test(file.name)
					? "This browser cannot open HEIC photos. Take a screenshot of the photo, or export it as JPG, and try that."
					: "That file could not be opened as a picture. Choose a PNG, JPG, WebP, GIF or SVG.",
			);
		}
		const { default: jsQR } = await import("jsqr");
		const size = { width: image.naturalWidth || 600, height: image.naturalHeight || 600 };
		for (const pass of scanPasses(size.width, size.height)) {
			if (attempt !== attemptRef.current) return;
			const context = drawScaled(image, size, pass.maxSide);
			const found = context ? decodeCanvas(jsQR, context, pass.stretch) : [];
			if (found.length > 0) {
				if (attempt !== attemptRef.current) return;
				setBusy(false);
				return showResults(found);
			}
			// Let the page repaint between passes on large photos.
			await new Promise((resolve) => setTimeout(resolve, 0));
		}
		finish("No QR code was found in this picture. Crop it so the code fills most of the frame, keep the white border around the code, and make sure all three corner squares are visible and sharp.");
	};

	const startCamera = async () => {
		stopCamera();
		setProblem(null);
		setError("");
		setResults([]);
		const attempt = attemptRef.current;
		const fail = (failure: Parameters<typeof explainCameraFailure>[0]) => {
			setStatus("");
			setProblem(explainCameraFailure(failure, detectPlatform(navigator.userAgent, navigator.maxTouchPoints)));
		};
		if (!window.isSecureContext) return fail({ name: "InsecureContext" });
		if (typeof navigator.mediaDevices?.getUserMedia !== "function") return fail({ name: "Unsupported" });
		setStatus("Waiting for the camera. Choose Allow if the browser asks.");
		let stream: MediaStream;
		try {
			stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facingRef.current }, width: { ideal: 1280 } } });
		} catch (caught) {
			if (attempt !== attemptRef.current) return;
			const { name, message, constraint } = caught as { name?: string; message?: string; constraint?: string };
			return fail({ name: name ?? "Error", message, constraint });
		}
		const video = videoRef.current;
		if (attempt !== attemptRef.current || !video) {
			stream.getTracks().forEach((track) => track.stop());
			return;
		}
		streamRef.current = stream;
		stream.getVideoTracks()[0]?.addEventListener("ended", () => {
			if (attempt !== attemptRef.current) return;
			stopCamera();
			setStatus("");
			setError("The camera was disconnected. Press Start camera to try again.");
		});
		video.srcObject = stream;
		// Show the picture first: iOS does not decode a video that is hidden.
		setCameraOn(true);
		await video.play().catch(() => {});
		const { default: jsQR } = await import("jsqr");
		if (attempt !== attemptRef.current) return;
		setStatus("Hold the code inside the picture. It is read on its own.");
		void navigator.mediaDevices
			.enumerateDevices()
			.then((devices) => setCameraCount(devices.filter((device) => device.kind === "videoinput").length))
			.catch(() => {});

		let frame = 0;
		const look = () => {
			if (attempt !== attemptRef.current) return;
			if (video.videoWidth > 0) {
				const context = drawScaled(video, { width: video.videoWidth, height: video.videoHeight }, Math.min(800, Math.max(video.videoWidth, video.videoHeight)));
				const found = context ? decodeCanvas(jsQR, context, frame % 3 === 2) : [];
				frame++;
				if (found.length > 0) {
					stopCamera();
					showResults(found);
					return;
				}
			}
			timerRef.current = setTimeout(look, FRAME_GAP_MS);
		};
		look();
	};

	const changeSource = (value: string) => {
		stopCamera();
		setBusy(false);
		setProblem(null);
		setError("");
		setStatus("");
		setSource(value as Source);
	};

	const clearHistory = () => {
		setHistory([]);
		try {
			localStorage.removeItem(HISTORY_KEY);
		} catch {
			// Nothing was stored.
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				<ToolModeTabs
					ariaLabel="Where the QR code is"
					value={source}
					onChange={changeSource}
					tabs={[
						{ value: "image", label: "Picture or screenshot" },
						{ value: "camera", label: "Camera" },
					]}
				/>
				{source === "image" ? (
					<ToolDropzone
						title={busy ? "Reading…" : "Choose or drop a picture of a QR code"}
						subtitle="PNG, JPG, WebP, GIF or SVG. Tilted, inverted and pale codes are fine."
						accept="image/*"
						icon={<ScanLine aria-hidden="true" className="h-7 w-7" />}
						disabled={busy}
						onFiles={(files) => void readFile(files[0])}
					/>
				) : (
					<div className="space-y-4">
						<div className={cameraOn ? "overflow-hidden rounded-(--radius-container) border border-(--color-border) bg-black" : "hidden"}>
							<video ref={videoRef} muted playsInline aria-label="Live camera picture" className="mx-auto max-h-[60vh] w-full object-contain" />
						</div>
						{!cameraOn && !problem && (
							<p className="text-sm text-(--color-text-secondary)">
								Press Start camera and point it at the code. The picture is read on this device, is never recorded, and the camera switches off as soon as a code is read.
							</p>
						)}
						<div className="flex flex-wrap gap-3">
							{cameraOn ? (
								<Button
									type="button"
									variant="outline"
									onClick={() => {
										stopCamera();
										setStatus("");
									}}
								>
									<CameraOff aria-hidden="true" className="h-4 w-4" /> Stop camera
								</Button>
							) : (
								<Button type="button" onClick={() => void startCamera()}>
									<Camera aria-hidden="true" className="h-4 w-4" /> {problem ? "Try again" : "Start camera"}
								</Button>
							)}
							{cameraOn && cameraCount > 1 && (
								<Button
									type="button"
									variant="outline"
									onClick={() => {
										facingRef.current = facingRef.current === "environment" ? "user" : "environment";
										void startCamera();
									}}
								>
									<SwitchCamera aria-hidden="true" className="h-4 w-4" /> Switch camera
								</Button>
							)}
						</div>
						{problem && (
							<div role="alert" className="space-y-2 text-sm">
								<p className="font-semibold text-(--color-text-error)">{problem.title}</p>
								<p>{problem.cause}</p>
								<ul className="ml-5 list-disc space-y-1">
									{problem.steps.map((step) => (
										<li key={step}>{step}</li>
									))}
								</ul>
							</div>
						)}
					</div>
				)}
				<p role="status" className="min-h-5 text-sm text-(--color-text-secondary)">
					{status}
				</p>
				{error && (
					<p role="alert" className="text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
			</ToolPanel>

			{results.map((text) => {
				const content = describeQr(text);
				const href = safeExternalHref(text);
				return (
					<ToolPanel key={text}>
						<ToolSectionTitle title={content.kind} />
						{content.fields.length > 0 && (
							<dl className="grid grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-[10rem_1fr]">
								{content.fields.map((field, index) => (
									<div key={`${field.label}-${index}`} className="contents">
										<dt className="text-(--color-text-secondary)">{field.label}</dt>
										<dd className="mb-2 break-words font-medium sm:mb-0">{field.value}</dd>
									</div>
								))}
							</dl>
						)}
						{content.caution && (
							<p className="text-sm">
								<strong>Check first:</strong> {content.caution}
							</p>
						)}
						<div>
							<p className="mb-1 text-xs text-(--color-text-secondary)">Exact text in the code</p>
							<pre className={`${DS.previewFrame} max-h-72 overflow-auto whitespace-pre-wrap font-mono text-sm break-all`}>{text}</pre>
						</div>
						<div className="flex flex-wrap gap-3">
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setCopiedText(text);
									void copy(text);
								}}
							>
								<Copy aria-hidden="true" className="h-4 w-4" /> {copied && copiedText === text ? "Copied" : "Copy text"}
							</Button>
							{href && (
								<Button variant="outline" asChild>
									<a href={href} target="_blank" rel="noopener noreferrer">
										<ExternalLink aria-hidden="true" className="h-4 w-4" /> Open link
									</a>
								</Button>
							)}
						</div>
					</ToolPanel>
				);
			})}

			{history.length > 0 && (
				<ToolPanel>
					<ToolSectionTitle
						icon={<History aria-hidden="true" className="h-4 w-4" />}
						title="Recent codes"
						subtitle="The last 10 results, saved in this browser only. Anyone who uses this browser can see them, Wi-Fi passwords included."
					/>
					<ul className="space-y-1">
						{history.map((item) => (
							<li key={item}>
								<button
									type="button"
									onClick={() => {
										setResults([item]);
										setError("");
										setStatus("Showing a saved result.");
									}}
									className="block min-h-11 w-full truncate rounded-(--radius-element) px-2 text-left font-mono text-sm hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-(--color-accent)"
								>
									{item}
								</button>
							</li>
						))}
					</ul>
					<Button type="button" variant="outline" onClick={clearHistory}>
						Clear recent codes
					</Button>
				</ToolPanel>
			)}
		</ToolShell>
	);
}

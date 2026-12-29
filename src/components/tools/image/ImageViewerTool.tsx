"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Maximize, Minus, Plus, RotateCw, Scan, Trash2 } from "lucide-react";
import { ToolDropzone, ToolFileBar, ToolPanel, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { openAnyImage } from "@/lib/image/open-any-image";
import { type Drawable, drawableSize, errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";
import { clampView, fitScale, type Size, turnedSize, type ViewState, zoomAt, zoomLabel } from "@/lib/image/viewer-math";
import { cn } from "@/lib/utils";

const ACCEPT = "image/*,.heic,.heif,.avif,.tif,.tiff,.jxl,.qoi";
const PAN_STEP = 60;

interface Opened extends Size {
	image: Drawable;
	file: File;
	index: number;
}

const formatSize = (bytes: number): string =>
	bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(1)} MB`;

export default function ImageViewerTool() {
	const [files, setFiles] = useState<File[]>([]);
	const [index, setIndex] = useState(0);
	const [opened, setOpened] = useState<Opened | null>(null);
	const [error, setError] = useState("");
	const [turns, setTurns] = useState(0);
	const [view, setView] = useState<ViewState | null>(null);
	const [frame, setFrame] = useState<Size>({ width: 0, height: 0 });
	const [canFullscreen, setCanFullscreen] = useState(false);
	const frameRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const pointers = useRef(new Map<number, { x: number; y: number }>());
	const helpId = useId();

	const file = files[index];
	// The picture is released as soon as another one is chosen, so an old one must never reach the canvas.
	const shown = opened?.file === file && opened?.index === index ? opened : null;
	const size = shown ? turnedSize(shown, turns) : null;
	// No stored view means "fit the frame", so it follows the window when that is resized.
	const current: ViewState | null = size && frame.width ? (view ?? { scale: fitScale(size, frame), x: 0, y: 0 }) : null;

	useEffect(() => {
		if (!file) return;
		let isStale = false;
		let held: Drawable | null = null;
		openAnyImage(file).then(
			(image) => {
				if (isStale) {
					releaseDrawable(image);
					return;
				}
				held = image;
				setOpened({ image, file, index, ...drawableSize(image) });
			},
			(reason) => {
				if (!isStale) setError(errorMessage(reason));
			},
		);
		return () => {
			isStale = true;
			if (held) releaseDrawable(held);
			setOpened(null);
			setError("");
			setView(null);
			setTurns(0);
		};
	}, [file, index]);

	const hasFiles = files.length > 0;
	useEffect(() => {
		const element = frameRef.current;
		if (!element || !hasFiles) return;
		setCanFullscreen(Boolean(document.fullscreenEnabled));
		const observer = new ResizeObserver(([entry]) => {
			setFrame({ width: entry.contentRect.width, height: entry.contentRect.height });
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [hasFiles]);

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx || !frame.width) return;
		const density = window.devicePixelRatio || 1;
		canvas.width = Math.round(frame.width * density);
		canvas.height = Math.round(frame.height * density);
		if (!shown || !current) return;
		ctx.setTransform(density, 0, 0, density, (frame.width / 2 + current.x) * density, (frame.height / 2 + current.y) * density);
		ctx.rotate((turns * Math.PI) / 2);
		ctx.scale(current.scale, current.scale);
		// Above 200 % the pixels themselves are what people want to see.
		ctx.imageSmoothingEnabled = current.scale < 2;
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(shown.image, -shown.width / 2, -shown.height / 2, shown.width, shown.height);
	}, [shown, current, frame, turns]);

	const zoomBy = useCallback(
		(factor: number, at = { x: 0, y: 0 }) => {
			if (!size || !frame.width) return;
			setView((old) => {
				const from = old ?? { scale: fitScale(size, frame), x: 0, y: 0 };
				return zoomAt(from, from.scale * factor, at, size, frame);
			});
		},
		[size, frame],
	);
	const pan = (dx: number, dy: number) => {
		if (!size || !current) return;
		setView(clampView({ ...current, x: current.x + dx, y: current.y + dy }, size, frame));
	};
	const go = (to: number) => {
		if (to >= 0 && to < files.length) setIndex(to);
	};

	// React registers wheel listeners as passive, so the page would scroll while zooming.
	const zoomRef = useRef(zoomBy);
	useEffect(() => {
		zoomRef.current = zoomBy;
	}, [zoomBy]);
	useEffect(() => {
		const element = frameRef.current;
		if (!element || !hasFiles) return;
		const onWheel = (event: WheelEvent) => {
			if (!event.ctrlKey && !event.metaKey && document.activeElement !== element && !document.fullscreenElement) return;
			event.preventDefault();
			const box = element.getBoundingClientRect();
			const at = { x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 };
			zoomRef.current(Math.exp(-event.deltaY * (event.deltaMode === 1 ? 0.05 : 0.002)), at);
		};
		element.addEventListener("wheel", onWheel, { passive: false });
		return () => element.removeEventListener("wheel", onWheel);
	}, [hasFiles]);

	const actualSize = () => size && current && setView(zoomAt(current, 1, { x: 0, y: 0 }, size, frame));
	const turn = () => {
		setTurns((old) => (old + 1) % 4);
		setView(null);
	};
	const fullscreen = () => {
		if (document.fullscreenElement) void document.exitFullscreen();
		else frameRef.current?.requestFullscreen().catch(() => setCanFullscreen(false));
	};

	const onKeyDown = (event: React.KeyboardEvent) => {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		const canPan = size && current && (size.width * current.scale > frame.width + 1 || size.height * current.scale > frame.height + 1);
		const actions: Record<string, () => void> = {
			ArrowLeft: () => (canPan ? pan(PAN_STEP, 0) : go(index - 1)),
			ArrowRight: () => (canPan ? pan(-PAN_STEP, 0) : go(index + 1)),
			ArrowUp: () => pan(0, PAN_STEP),
			ArrowDown: () => pan(0, -PAN_STEP),
			PageUp: () => go(index - 1),
			PageDown: () => go(index + 1),
			Home: () => go(0),
			End: () => go(files.length - 1),
			"+": () => zoomBy(1.25),
			"=": () => zoomBy(1.25),
			"-": () => zoomBy(0.8),
			"0": () => setView(null),
			"1": actualSize,
			r: turn,
			f: fullscreen,
		};
		const action = actions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
		if (!action) return;
		event.preventDefault();
		action();
	};

	const onPointerMove = (event: React.PointerEvent) => {
		const before = pointers.current.get(event.pointerId);
		if (!before) return;
		const now = { x: event.clientX, y: event.clientY };
		const others = [...pointers.current].filter(([id]) => id !== event.pointerId).map(([, point]) => point);
		if (others.length === 1) {
			const box = event.currentTarget.getBoundingClientRect();
			const spread = (point: { x: number; y: number }) => Math.max(1, Math.hypot(point.x - others[0].x, point.y - others[0].y));
			zoomBy(spread(now) / spread(before), {
				x: (now.x + others[0].x) / 2 - box.left - box.width / 2,
				y: (now.y + others[0].y) / 2 - box.top - box.height / 2,
			});
		} else if (others.length === 0) {
			pan(now.x - before.x, now.y - before.y);
		}
		pointers.current.set(event.pointerId, now);
	};
	const endPointer = (event: React.PointerEvent) => pointers.current.delete(event.pointerId);

	return (
		<ToolShell>
			<ToolPanel>
				{!hasFiles ? (
					<ToolDropzone
						title="Choose pictures to look at"
						subtitle="JPG, PNG, WebP, GIF, AVIF, BMP, ICO, HEIC, TIFF, JPEG XL or QOI. Pick several to flip through them."
						accept={ACCEPT}
						multiple
						onFiles={(chosen) => {
							setFiles(chosen);
							setIndex(0);
						}}
					/>
				) : (
					<>
						<ToolFileBar>
							<span className="min-w-0 break-all" role="status">
								<strong className="text-(--color-text-primary)">{file.name}</strong>
								{files.length > 1 && ` · ${index + 1} of ${files.length}`}
								{shown && ` · ${shown.width} × ${shown.height} px`} · {formatSize(file.size)}
							</span>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={() => {
									setFiles([]);
									setIndex(0);
								}}
							>
								<Trash2 aria-hidden="true" className="h-4 w-4" />
								Close all
							</Button>
						</ToolFileBar>
						<div
							ref={frameRef}
							tabIndex={0}
							role="application"
							aria-label={`Picture ${file.name}. Plus and minus zoom, arrow keys move, Page Up and Page Down change the picture.`}
							aria-describedby={helpId}
							onKeyDown={onKeyDown}
							onDoubleClick={() => (view ? setView(null) : actualSize())}
							onPointerDown={(event) => {
								event.currentTarget.setPointerCapture(event.pointerId);
								pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
							}}
							onPointerMove={onPointerMove}
							onPointerUp={endPointer}
							onPointerCancel={endPointer}
							className={cn(
								"sopkit-checker relative h-[60vh] min-h-72 w-full touch-none overflow-hidden rounded-lg border border-(--color-border) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
								shown && "cursor-grab active:cursor-grabbing",
							)}
						>
							<canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
							{!shown && !error && (
								<p className="absolute inset-0 flex items-center justify-center gap-2 text-sm">
									<Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" /> Opening…
								</p>
							)}
						</div>
						{error && (
							<p role="alert" className="break-words text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
						<div className="flex flex-wrap items-center justify-center gap-2">
							{files.length > 1 && (
								<Button type="button" variant="outline" size="icon" aria-label="Previous picture" disabled={index === 0} onClick={() => go(index - 1)}>
									<ChevronLeft aria-hidden="true" className="h-4 w-4" />
								</Button>
							)}
							<Button type="button" variant="outline" size="icon" aria-label="Zoom out" disabled={!shown} onClick={() => zoomBy(0.8)}>
								<Minus aria-hidden="true" className="h-4 w-4" />
							</Button>
							<span className="w-16 text-center text-sm tabular-nums" aria-live="polite">
								{current ? zoomLabel(current.scale) : "–"}
							</span>
							<Button type="button" variant="outline" size="icon" aria-label="Zoom in" disabled={!shown} onClick={() => zoomBy(1.25)}>
								<Plus aria-hidden="true" className="h-4 w-4" />
							</Button>
							<Button type="button" variant="outline" size="sm" disabled={!shown} onClick={() => setView(null)}>
								<Scan aria-hidden="true" className="h-4 w-4" />
								Fit
							</Button>
							<Button type="button" variant="outline" size="sm" disabled={!shown} onClick={actualSize}>
								100%
							</Button>
							<Button type="button" variant="outline" size="icon" aria-label="Rotate a quarter turn" disabled={!shown} onClick={turn}>
								<RotateCw aria-hidden="true" className="h-4 w-4" />
							</Button>
							{canFullscreen && (
								<Button type="button" variant="outline" size="icon" aria-label="Full screen" onClick={fullscreen}>
									<Maximize aria-hidden="true" className="h-4 w-4" />
								</Button>
							)}
							{files.length > 1 && (
								<Button
									type="button"
									variant="outline"
									size="icon"
									aria-label="Next picture"
									disabled={index === files.length - 1}
									onClick={() => go(index + 1)}
								>
									<ChevronRight aria-hidden="true" className="h-4 w-4" />
								</Button>
							)}
						</div>
						<p id={helpId} className="text-center text-xs text-(--color-text-secondary)">
							Drag to move, pinch or Ctrl + scroll to zoom, double-click for full size. Keys: + and − zoom, 0 fits, 1 is 100%, R
							rotates, F fills the screen, Page Up and Page Down change the picture.
						</p>
					</>
				)}
			</ToolPanel>
		</ToolShell>
	);
}

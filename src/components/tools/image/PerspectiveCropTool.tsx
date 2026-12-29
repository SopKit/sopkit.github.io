"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Crop, Download, ScanLine, Trash2 } from "lucide-react";
import {
	DS,
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolPreviewFrame,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { openAnyImage } from "@/lib/image/open-any-image";
import { isConvexQuad, MAX_OUTPUT_PIXELS, MAX_OUTPUT_SIDE, outputSize, type Point, type Quad, rectangleRatio, type Size } from "@/lib/image/perspective";
import { baseName, saveBlob } from "@/lib/image/print-render";
import { type Drawable, drawableSize, errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";

const CORNER_NAMES = ["Top left", "Top right", "Bottom right", "Bottom left"];
const START: Quad = [[10, 10], [90, 10], [90, 90], [10, 90]];
const WHOLE: Quad = [[0, 0], [100, 0], [100, 100], [0, 100]];
const SHAPES: { value: string; label: string; ratio?: number }[] = [
	{ value: "auto", label: "Automatic, from the corners" },
	{ value: "a4p", label: "A4, upright", ratio: 210 / 297 },
	{ value: "a4l", label: "A4, sideways", ratio: 297 / 210 },
	{ value: "letterp", label: "US Letter, upright", ratio: 8.5 / 11 },
	{ value: "letterl", label: "US Letter, sideways", ratio: 11 / 8.5 },
	{ value: "square", label: "Square", ratio: 1 },
	{ value: "3:2", label: "3:2", ratio: 3 / 2 },
	{ value: "2:3", label: "2:3", ratio: 2 / 3 },
	{ value: "4:3", label: "4:3", ratio: 4 / 3 },
	{ value: "3:4", label: "3:4", ratio: 3 / 4 },
	{ value: "16:9", label: "16:9", ratio: 16 / 9 },
	{ value: "exact", label: "Exact size in pixels" },
];
const SELECT_CLASS =
	"block h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)";
/** Longest side of the on-screen copy, and of the live result. */
const PREVIEW_SIDE = 1200;
const RESULT_SIDE = 480;

interface Photo extends Size {
	image: Drawable;
	name: string;
	previewUrl: string;
	small: ImageData;
}

function draw(image: Drawable, size: Size, limit: number): { canvas: HTMLCanvasElement; pixels: ImageData } {
	const scale = Math.min(1, limit / Math.max(size.width, size.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(2, Math.round(size.width * scale));
	canvas.height = Math.max(2, Math.round(size.height * scale));
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) throw new Error("This browser could not open a drawing surface for this photo.");
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
	return { canvas, pixels: ctx.getImageData(0, 0, canvas.width, canvas.height) };
}

const pngOf = (canvas: HTMLCanvasElement, type: string) =>
	new Promise<Blob>((resolve, reject) => {
		canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("This browser could not save the picture."))), type, 0.95);
	});

const cornerText = (corners: Quad): string => corners.map((point) => point.join(" ")).join("\n");

export default function PerspectiveCropTool() {
	const [photo, setPhoto] = useState<Photo | null>(null);
	const [corners, setCorners] = useState<Quad>(START);
	const [shape, setShape] = useState("auto");
	const [exact, setExact] = useState({ width: "1000", height: "1000" });
	const [format, setFormat] = useState<"png" | "jpeg">("jpeg");
	const [error, setError] = useState("");
	const [resultError, setResultError] = useState("");
	const [status, setStatus] = useState("");
	const [busy, setBusy] = useState(false);
	const photoRef = useRef<Photo | null>(null);
	const frame = useRef<HTMLDivElement>(null);
	const dragging = useRef<number | null>(null);
	const resultRef = useRef<HTMLCanvasElement>(null);
	const loadId = useRef(0);
	const helpId = useId();

	const release = () => {
		if (!photoRef.current) return;
		releaseDrawable(photoRef.current.image);
		URL.revokeObjectURL(photoRef.current.previewUrl);
		photoRef.current = null;
	};
	useEffect(
		() => () => {
			loadId.current++;
			release();
		},
		[],
	);

	const quad = photo ? (corners.map(([x, y]) => [(x * photo.width) / 100, (y * photo.height) / 100]) as Quad) : null;
	const isValid = quad !== null && isConvexQuad(quad);
	const [exactWidth, exactHeight] = [Number(exact.width), Number(exact.height)];
	const isExactValid =
		[exactWidth, exactHeight].every((side) => Number.isInteger(side) && side >= 2 && side <= MAX_OUTPUT_SIDE) &&
		exactWidth * exactHeight <= MAX_OUTPUT_PIXELS;
	const target: Size | null =
		!quad || !photo || !isValid
			? null
			: shape === "exact"
				? isExactValid
					? { width: exactWidth, height: exactHeight }
					: null
				: outputSize(quad, SHAPES.find((item) => item.value === shape)?.ratio ?? rectangleRatio(quad, photo));
	const targetWidth = target?.width ?? 0;
	const targetHeight = target?.height ?? 0;

	useEffect(() => {
		if (!photo || !targetWidth) return;
		let isStale = false;
		const timer = setTimeout(async () => {
			try {
				const { perspectiveCrop } = await import("@/lib/engines/image-workflows.js");
				if (isStale || !resultRef.current) return;
				const scale = Math.min(1, RESULT_SIDE / Math.max(targetWidth, targetHeight));
				const pixels = perspectiveCrop(
					photo.small,
					cornerText(corners),
					Math.max(2, Math.round(targetWidth * scale)),
					Math.max(2, Math.round(targetHeight * scale)),
				) as ImageData;
				resultRef.current.width = pixels.width;
				resultRef.current.height = pixels.height;
				resultRef.current.getContext("2d")?.putImageData(pixels, 0, 0);
				setResultError("");
			} catch (reason) {
				if (!isStale) setResultError(errorMessage(reason));
			}
		}, 60);
		return () => {
			isStale = true;
			clearTimeout(timer);
		};
	}, [photo, corners, targetWidth, targetHeight]);

	const findEdges = async (image: Photo): Promise<boolean> => {
		const { detectCorners } = await import("@/lib/engines/document-scan.js");
		try {
			setCorners(detectCorners(image.image) as Quad);
			return true;
		} catch {
			return false;
		}
	};

	const openFiles = async (files: File[]) => {
		const file = files[0];
		if (!file) return;
		const id = ++loadId.current;
		setError("");
		setStatus("");
		setBusy(true);
		try {
			const image = await openAnyImage(file);
			const size = drawableSize(image);
			const { canvas, pixels } = draw(image, size, PREVIEW_SIDE);
			const blob = await pngOf(canvas, "image/png");
			if (id !== loadId.current) {
				releaseDrawable(image);
				return;
			}
			release();
			const next: Photo = { image, ...size, name: file.name, previewUrl: URL.createObjectURL(blob), small: pixels };
			photoRef.current = next;
			setCorners(START);
			setPhoto(next);
			setStatus(
				(await findEdges(next))
					? "Four edges were found. Drag a corner if one is off."
					: "No clear edges were found. Drag the four corners onto the thing you want to straighten.",
			);
		} catch (reason) {
			if (id === loadId.current) setError(errorMessage(reason));
		} finally {
			if (id === loadId.current) setBusy(false);
		}
	};

	const setCorner = (index: number, x: number, y: number) => {
		const clamp = (value: number) => Math.round(Math.min(100, Math.max(0, value)) * 100) / 100;
		setCorners((current) => current.map((point, i) => (i === index ? ([clamp(x), clamp(y)] as Point) : point)) as Quad);
	};
	const onPointerMove = (event: React.PointerEvent) => {
		const box = frame.current?.getBoundingClientRect();
		if (dragging.current === null || !box) return;
		setCorner(dragging.current, ((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100);
	};
	const stopDragging = () => {
		dragging.current = null;
	};

	const save = async () => {
		if (!photo || !target) return;
		setError("");
		setBusy(true);
		try {
			// Lets the button show that it is working before the pixels are computed.
			await new Promise((resolve) => setTimeout(resolve, 30));
			const { perspectiveCrop } = await import("@/lib/engines/image-workflows.js");
			const { pixels } = draw(photo.image, photo, 8192);
			const flat = perspectiveCrop(pixels, cornerText(corners), target.width, target.height) as ImageData;
			const canvas = document.createElement("canvas");
			canvas.width = flat.width;
			canvas.height = flat.height;
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error("This browser could not open a drawing surface of that size.");
			ctx.putImageData(flat, 0, 0);
			if (format === "jpeg") {
				ctx.globalCompositeOperation = "destination-over";
				ctx.fillStyle = "#ffffff";
				ctx.fillRect(0, 0, canvas.width, canvas.height);
			}
			const name = `${baseName(photo.name)}-straight.${format === "jpeg" ? "jpg" : "png"}`;
			saveBlob(await pngOf(canvas, `image/${format}`), name);
			setStatus(`Saved ${name}, ${flat.width} × ${flat.height} px.`);
			canvas.width = 0;
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setBusy(false);
		}
	};

	return (
		<ToolShell>
			<ToolPanel>
				{photo ? (
					<ToolFileBar>
						<span className="min-w-0 break-all">
							<strong className="text-(--color-text-primary)">{photo.name}</strong> · {photo.width} × {photo.height} px
						</span>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								loadId.current++;
								release();
								setPhoto(null);
								setStatus("");
								setError("");
							}}
						>
							<Trash2 aria-hidden="true" className="h-4 w-4" />
							Choose another photo
						</Button>
					</ToolFileBar>
				) : (
					<ToolDropzone
						title="Choose a photo taken at an angle"
						subtitle="A sign, painting, screen, whiteboard, window or page. JPG, PNG, WebP, HEIC or TIFF."
						accept="image/*,.heic,.heif,.avif,.tif,.tiff"
						onFiles={(files) => void openFiles(files)}
						disabled={busy}
					/>
				)}
				{error && (
					<p role="alert" className="break-words text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
				<p role="status" className={status ? "text-sm text-(--color-text-secondary)" : "sr-only"}>
					{status}
				</p>
			</ToolPanel>

			{photo && (
				<ToolGrid>
					<ToolGridMain>
						<ToolPanel>
							<ToolSectionTitle icon={<Crop aria-hidden="true" className="h-4 w-4" />} title="Corners" />
							<div className="flex justify-center px-3 py-2">
								{/* The wrapper is exactly as large as the photo, so corner percentages map straight to it. */}
								<div ref={frame} className="relative w-fit touch-none select-none" onPointerMove={onPointerMove}>
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img src={photo.previewUrl} alt={`Your photo ${photo.name}`} draggable={false} className="block max-h-[32rem] max-w-full" />
									<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
										<path fillRule="evenodd" fill="rgb(0 0 0 / 0.45)" d={`M0 0H100V100H0Z M${corners.map((point) => point.join(" ")).join(" L")}Z`} />
										<polygon
											points={corners.map((point) => point.join(",")).join(" ")}
											fill="none"
											stroke={isValid ? "#3b82f6" : "#ef4444"}
											strokeWidth={2.5}
											vectorEffect="non-scaling-stroke"
										/>
									</svg>
									{corners.map(([x, y], index) => (
										<button
											key={CORNER_NAMES[index]}
											type="button"
											aria-label={`${CORNER_NAMES[index]} corner, ${x.toFixed(1)}% across, ${y.toFixed(1)}% down. Use the arrow keys to move it.`}
											aria-describedby={helpId}
											style={{ left: `${x}%`, top: `${y}%` }}
											onPointerDown={(event) => {
												event.currentTarget.setPointerCapture(event.pointerId);
												dragging.current = index;
											}}
											onPointerUp={stopDragging}
											onPointerCancel={stopDragging}
											onKeyDown={(event) => {
												const step = event.shiftKey ? 2 : 0.2;
												const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
												if (!move) return;
												event.preventDefault();
												setCorner(index, x + move[0], y + move[1]);
											}}
											className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-(--color-accent) active:cursor-grabbing"
										>
											<span className="h-5 w-5 rounded-full border-[3px] border-white bg-blue-500/60 shadow-md" />
										</button>
									))}
								</div>
							</div>
							<p id={helpId} className="text-xs text-(--color-text-secondary)">
								Drag each handle onto a corner. With the keyboard, tab to a handle and use the arrow keys, with Shift for larger steps.
							</p>
							<div className="flex flex-wrap gap-2">
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={async () => setStatus((await findEdges(photo)) ? "Four edges were found." : "No clear edges were found. Place the corners by hand.")}
								>
									<ScanLine aria-hidden="true" className="h-4 w-4" />
									Find the edges
								</Button>
								<Button type="button" size="sm" variant="outline" onClick={() => setCorners(WHOLE)}>
									Whole photo
								</Button>
							</div>
						</ToolPanel>
					</ToolGridMain>
					<ToolGridSide>
						<ToolPanel>
							<ToolSectionTitle title="Result" />
							{isValid ? (
								<ToolPreviewFrame className="flex justify-center">
									<canvas ref={resultRef} role="img" aria-label="Straightened picture" className="block h-auto max-h-80 max-w-full" />
								</ToolPreviewFrame>
							) : (
								<p role="alert" className="text-sm text-(--color-text-error)">
									The corners cross each other. Move them so that they go around the picture: top left, top right, bottom right, bottom left.
								</p>
							)}
							{resultError && isValid && (
								<p role="alert" className="text-sm text-(--color-text-error)">
									{resultError}
								</p>
							)}
							<ToolField label="Shape of the result">
								<select value={shape} onChange={(event) => setShape(event.target.value)} className={SELECT_CLASS}>
									{SHAPES.map((item) => (
										<option key={item.value} value={item.value}>
											{item.label}
										</option>
									))}
								</select>
							</ToolField>
							{shape === "exact" && (
								<div className="grid grid-cols-2 gap-3">
									<ToolField label="Width (px)" type="number" min={2} max={MAX_OUTPUT_SIDE} value={exact.width} onChange={(event) => setExact({ ...exact, width: event.target.value })} />
									<ToolField label="Height (px)" type="number" min={2} max={MAX_OUTPUT_SIDE} value={exact.height} onChange={(event) => setExact({ ...exact, height: event.target.value })} />
								</div>
							)}
							{shape === "exact" && !isExactValid && (
								<p role="alert" className="text-sm text-(--color-text-error)">
									Use whole numbers from 2 to 4,096, and no more than 16 million pixels in total.
								</p>
							)}
							<ToolField label="Save as">
								<select value={format} onChange={(event) => setFormat(event.target.value as typeof format)} className={SELECT_CLASS}>
									<option value="jpeg">JPG, smaller file</option>
									<option value="png">PNG, no compression loss</option>
								</select>
							</ToolField>
							<div className={DS.panel.divider}>
								<Button type="button" className="w-full" disabled={!target || busy} onClick={() => void save()}>
									<Download aria-hidden="true" className="h-4 w-4" />
									{busy ? "Working…" : target ? `Save ${target.width} × ${target.height} px` : "Save"}
								</Button>
							</div>
						</ToolPanel>
					</ToolGridSide>
				</ToolGrid>
			)}
		</ToolShell>
	);
}

"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CircleDashed, Download, RotateCcw, Trash2 } from "lucide-react";
import {
	DS,
	ToolDropzone,
	ToolField,
	ToolFileBar,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import {
	centredView,
	type CircleView,
	clampView,
	dragView,
	MAX_ZOOM,
	MIN_ZOOM,
	nativeOutput,
	type PhotoSize,
	placePhoto,
} from "@/lib/image/circle-crop";
import { baseName, decodePhoto, looksLikeImage, makeSurface, saveBlob } from "@/lib/image/print-render";
import { type Drawable, drawableSize, errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";
import { cn } from "@/lib/utils";

const PREVIEW = 320;
const SIZES = [128, 256, 400, 512, 1024];
const SELECT_CLASS =
	"block h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)";

interface Photo extends PhotoSize {
	image: Drawable;
	name: string;
}

interface Look {
	background: string | null;
	ringPercent: number;
	ringColor: string;
}

/** Used for the preview and the saved file, so both always match. */
function paint(ctx: CanvasRenderingContext2D, output: number, photo: Photo, view: CircleView, look: Look) {
	const centre = output / 2;
	ctx.clearRect(0, 0, output, output);
	ctx.save();
	ctx.beginPath();
	ctx.arc(centre, centre, centre, 0, Math.PI * 2);
	ctx.clip();
	if (look.background) {
		ctx.fillStyle = look.background;
		ctx.fillRect(0, 0, output, output);
	}
	const at = placePhoto(photo, view, output);
	ctx.drawImage(photo.image, at.x, at.y, at.width, at.height);
	ctx.restore();
	if (look.ringPercent > 0) {
		const line = (output * look.ringPercent) / 100;
		ctx.beginPath();
		ctx.arc(centre, centre, centre - line / 2, 0, Math.PI * 2);
		ctx.lineWidth = line;
		ctx.strokeStyle = look.ringColor;
		ctx.stroke();
	}
}

export default function CircularImageCropTool() {
	const [photo, setPhoto] = useState<Photo | null>(null);
	const [view, setView] = useState<CircleView>({ zoom: 1, x: 0, y: 0 });
	const [size, setSize] = useState("native");
	const [fill, setFill] = useState<"transparent" | "color">("transparent");
	const [fillColor, setFillColor] = useState("#ffffff");
	const [ringPercent, setRingPercent] = useState(0);
	const [ringColor, setRingColor] = useState("#ffffff");
	const [error, setError] = useState("");
	const [status, setStatus] = useState("");
	const [loading, setLoading] = useState(false);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const photoRef = useRef<Photo | null>(null);
	const drag = useRef<{ x: number; y: number } | null>(null);
	const loadId = useRef(0);
	const zoomId = useId();
	const ringId = useId();
	const helpId = useId();

	useEffect(
		() => () => {
			if (photoRef.current) releaseDrawable(photoRef.current.image);
		},
		[],
	);

	const background = fill === "color" ? fillColor : null;
	const native = photo ? nativeOutput(photo, view.zoom) : 0;
	const output = size === "native" ? native : Number(size);

	useEffect(() => {
		const ctx = canvasRef.current?.getContext("2d");
		if (!ctx || !photo) return;
		ctx.imageSmoothingQuality = "high";
		paint(ctx, PREVIEW * 2, photo, view, { background, ringPercent, ringColor });
	}, [photo, view, background, ringPercent, ringColor]);

	const openFiles = async (files: File[]) => {
		const file = files[0];
		if (!file) return;
		const id = ++loadId.current;
		setStatus("");
		if (!looksLikeImage(file)) {
			setError(`${file.name} is not an image. Choose a JPG, PNG, WebP or HEIC file.`);
			return;
		}
		setError("");
		setLoading(true);
		try {
			const image = await decodePhoto(file);
			if (id !== loadId.current) {
				releaseDrawable(image);
				return;
			}
			if (photoRef.current) releaseDrawable(photoRef.current.image);
			const next: Photo = { image, name: file.name, ...drawableSize(image) };
			photoRef.current = next;
			setView(centredView(next));
			setPhoto(next);
		} catch (reason) {
			if (id === loadId.current) setError(errorMessage(reason));
		} finally {
			if (id === loadId.current) setLoading(false);
		}
	};

	const removePhoto = () => {
		loadId.current++;
		if (photoRef.current) releaseDrawable(photoRef.current.image);
		photoRef.current = null;
		setPhoto(null);
		setStatus("");
	};

	const move = useCallback(
		(dx: number, dy: number) => {
			const shown = canvasRef.current?.getBoundingClientRect().width || PREVIEW;
			if (photo) setView((current) => dragView(photo, current, dx, dy, shown));
		},
		[photo],
	);
	const zoomTo = (zoom: number) => photo && setView((current) => clampView(photo, { ...current, zoom }));

	const onKeyDown = (event: React.KeyboardEvent) => {
		const step = event.shiftKey ? 20 : 4;
		const moves: Record<string, [number, number]> = {
			ArrowLeft: [-step, 0],
			ArrowRight: [step, 0],
			ArrowUp: [0, -step],
			ArrowDown: [0, step],
		};
		if (moves[event.key]) {
			event.preventDefault();
			move(...moves[event.key]);
		} else if (event.key === "+" || event.key === "=" || event.key === "-") {
			event.preventDefault();
			zoomTo(view.zoom * (event.key === "-" ? 1 / 1.1 : 1.1));
		}
	};

	const download = () => {
		if (!photo) return;
		try {
			const { canvas, ctx } = makeSurface({ width: output, height: output });
			paint(ctx, output, photo, view, { background, ringPercent, ringColor });
			canvas.toBlob((blob) => {
				if (!blob) {
					setError("This browser could not save the picture. Pick a smaller size.");
					return;
				}
				const name = `${baseName(photo.name)}-circle-${output}px.png`;
				saveBlob(blob, name);
				setError("");
				setStatus(`Saved ${name}.`);
			}, "image/png");
		} catch (reason) {
			setError(errorMessage(reason));
		}
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						{photo ? (
							<>
								<ToolFileBar>
									<span className="min-w-0 break-all">
										<strong className="text-(--color-text-primary)">{photo.name}</strong> · {photo.width} × {photo.height} px
									</span>
									<Button variant="ghost" size="sm" onClick={removePhoto}>
										<Trash2 aria-hidden="true" className="mr-1.5 h-4 w-4" />
										Remove photo
									</Button>
								</ToolFileBar>
								<div className="flex justify-center">
									<canvas
										ref={canvasRef}
										width={PREVIEW * 2}
										height={PREVIEW * 2}
										tabIndex={0}
										role="application"
										aria-label="Circle preview. Drag, or use the arrow keys to move the photo and plus or minus to zoom."
										aria-describedby={helpId}
										onKeyDown={onKeyDown}
										onPointerDown={(event) => {
											event.currentTarget.setPointerCapture(event.pointerId);
											drag.current = { x: event.clientX, y: event.clientY };
										}}
										onPointerMove={(event) => {
											if (!drag.current) return;
											move(event.clientX - drag.current.x, event.clientY - drag.current.y);
											drag.current = { x: event.clientX, y: event.clientY };
										}}
										onPointerUp={() => {
											drag.current = null;
										}}
										onPointerCancel={() => {
											drag.current = null;
										}}
										className="sopkit-checker aspect-square w-full max-w-80 cursor-move touch-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent)"
									/>
								</div>
								<p id={helpId} className="text-center text-xs text-(--color-text-secondary)">
									Drag to move the photo. The checks mark what will be transparent.
								</p>
							</>
						) : (
							<ToolDropzone
								title="Choose a photo or logo"
								subtitle="JPG, PNG, WebP or HEIC"
								accept="image/*,.heic,.heif"
								onFiles={openFiles}
								disabled={loading}
							/>
						)}
						{error && (
							<p role="alert" className="break-words text-sm text-(--color-text-error)">
								{error}
							</p>
						)}
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<CircleDashed aria-hidden="true" className="h-4 w-4" />} title="Circle" />
						<div className="space-y-1.5">
							<label htmlFor={zoomId} className="flex justify-between text-sm font-medium">
								<span>Zoom</span>
								<span>{Math.round(view.zoom * 100)}%</span>
							</label>
							<input
								id={zoomId}
								type="range"
								min={MIN_ZOOM}
								max={MAX_ZOOM}
								step={0.01}
								value={view.zoom}
								disabled={!photo}
								onChange={(event) => zoomTo(Number(event.target.value))}
								className="h-8 w-full cursor-pointer accent-(--color-text-primary) disabled:opacity-50"
							/>
							<Button size="sm" variant="outline" disabled={!photo} onClick={() => photo && setView(centredView(photo))}>
								<RotateCcw aria-hidden="true" className="mr-1.5 h-4 w-4" />
								Center and reset
							</Button>
						</div>

						<div className={cn("space-y-4", DS.panel.divider)}>
							<ToolField label="Size of the saved picture">
								<select value={size} onChange={(event) => setSize(event.target.value)} className={SELECT_CLASS}>
									<option value="native">{photo ? `Full detail, ${native} × ${native} px` : "Full detail of the photo"}</option>
									{SIZES.map((value) => (
										<option key={value} value={value}>
											{value} × {value} px
										</option>
									))}
								</select>
							</ToolField>
							{photo && output > native && (
								<p className="text-sm text-(--color-text-warning)">
									The circle covers only {native} px of the photo, so {output} px is an enlargement and will look softer.
								</p>
							)}
							<ToolField label="Empty space behind the photo">
								<select value={fill} onChange={(event) => setFill(event.target.value as typeof fill)} className={SELECT_CLASS}>
									<option value="transparent">Transparent</option>
									<option value="color">Color</option>
								</select>
							</ToolField>
							{fill === "color" && (
								<ToolField label="Fill color" type="color" value={fillColor} onChange={(event) => setFillColor(event.target.value)} />
							)}
							<div className="space-y-1.5">
								<label htmlFor={ringId} className="flex justify-between text-sm font-medium">
									<span>Border ring</span>
									<span>{ringPercent === 0 ? "None" : `${ringPercent}% of the width`}</span>
								</label>
								<input
									id={ringId}
									type="range"
									min={0}
									max={12}
									step={0.5}
									value={ringPercent}
									onChange={(event) => setRingPercent(Number(event.target.value))}
									className="h-8 w-full cursor-pointer accent-(--color-text-primary)"
								/>
							</div>
							{ringPercent > 0 && (
								<ToolField label="Ring color" type="color" value={ringColor} onChange={(event) => setRingColor(event.target.value)} />
							)}
						</div>

						<Button size="lg" className="w-full" disabled={!photo} onClick={download}>
							<Download aria-hidden="true" className="mr-2 h-4 w-4" />
							Download circle PNG
						</Button>
						<p role="status" className="break-words text-sm text-(--color-text-success)">
							{status}
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

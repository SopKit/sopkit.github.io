"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeftRight, Download, Settings2, Trash2 } from "lucide-react";
import {
	DS,
	ToolDropzone,
	ToolFileBar,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { comparePixels, type PixelComparison, shareLabel } from "@/lib/image/compare-pixels";
import { openAnyImage } from "@/lib/image/open-any-image";
import { saveBlob } from "@/lib/image/print-render";
import { drawableSize, errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";

type Mode = "slider" | "difference" | "side";
type Slot = 0 | 1;

interface Picture {
	name: string;
	width: number;
	height: number;
	canvas: HTMLCanvasElement;
}

const MODES = [
	{ value: "slider", label: "Slider" },
	{ value: "difference", label: "Difference" },
	{ value: "side", label: "Side by side" },
];
const SLOT_TITLE = ["First picture", "Second picture"] as const;
const ACCEPT = "image/*,.heic,.heif,.avif,.tif,.tiff,.jxl,.qoi";
const MAX_PIXELS = 40_000_000;
const RANGE_CLASS = "h-8 w-full cursor-pointer accent-(--color-text-primary)";

async function openPicture(file: File): Promise<Picture> {
	const image = await openAnyImage(file);
	try {
		const { width, height } = drawableSize(image);
		if (width * height > MAX_PIXELS) throw new Error(`${file.name} has more than 40 megapixels. Make it smaller first.`);
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext("2d", { willReadFrequently: true });
		if (!ctx) throw new Error("This browser could not open a drawing surface for this picture.");
		ctx.drawImage(image, 0, 0);
		return { name: file.name, width, height, canvas };
	} finally {
		releaseDrawable(image);
	}
}

/** The second picture at the size of the first, so pixels line up. */
function sameSize(first: Picture, second: Picture): HTMLCanvasElement {
	if (first.width === second.width && first.height === second.height) return second.canvas;
	const canvas = document.createElement("canvas");
	canvas.width = first.width;
	canvas.height = first.height;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) throw new Error("This browser could not open a drawing surface for this picture.");
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(second.canvas, 0, 0, first.width, first.height);
	return canvas;
}

export default function ImageCompareTool() {
	const [pictures, setPictures] = useState<[Picture | null, Picture | null]>([null, null]);
	const [mode, setMode] = useState<Mode>("slider");
	const [split, setSplit] = useState(50);
	const [tolerance, setTolerance] = useState(0);
	const [boost, setBoost] = useState(4);
	const [result, setResult] = useState<PixelComparison | null>(null);
	const [error, setError] = useState("");
	const [opening, setOpening] = useState(false);
	const viewRef = useRef<HTMLCanvasElement>(null);
	const matched = useRef<{ key: Picture; other: Picture; canvas: HTMLCanvasElement } | null>(null);
	const loadId = useRef([0, 0]);
	const isDragging = useRef(false);
	const splitId = useId();
	const toleranceId = useId();
	const boostId = useId();

	useEffect(() => {
		const ids = loadId.current;
		return () => {
			ids[0]++;
			ids[1]++;
		};
	}, []);

	const [first, second] = pictures;
	const isDifferentSize = Boolean(first && second && (first.width !== second.width || first.height !== second.height));

	useEffect(() => {
		const view = viewRef.current;
		if (!view || !first || !second) return;
		const ctx = view.getContext("2d");
		if (!ctx) return;
		if (matched.current?.key !== first || matched.current.other !== second) {
			matched.current = { key: first, other: second, canvas: sameSize(first, second) };
		}
		const other = matched.current.canvas;
		if (mode === "side") {
			const gap = Math.max(4, Math.round(first.width / 100));
			view.width = first.width + gap + second.width;
			view.height = Math.max(first.height, second.height);
			ctx.drawImage(first.canvas, 0, 0);
			ctx.drawImage(second.canvas, first.width + gap, 0);
			return;
		}
		if (view.width !== first.width || view.height !== first.height) {
			view.width = first.width;
			view.height = first.height;
		}
		ctx.clearRect(0, 0, view.width, view.height);
		if (mode === "slider") {
			const cut = Math.round((first.width * split) / 100);
			if (cut > 0) ctx.drawImage(first.canvas, 0, 0, cut, first.height, 0, 0, cut, first.height);
			if (cut < first.width) ctx.drawImage(other, cut, 0, first.width - cut, first.height, cut, 0, first.width - cut, first.height);
			return;
		}
		const read = (canvas: HTMLCanvasElement) =>
			(canvas.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D).getImageData(0, 0, first.width, first.height);
		const target = ctx.createImageData(first.width, first.height);
		setResult(comparePixels(read(first.canvas).data, read(other).data, first.width, tolerance, target.data, boost));
		ctx.putImageData(target, 0, 0);
	}, [first, second, mode, split, tolerance, boost]);

	const load = async (slot: Slot, files: File[]) => {
		const targets: [Slot, File][] = files.length > 1 ? [[0, files[0]], [1, files[1]]] : files[0] ? [[slot, files[0]]] : [];
		if (targets.length === 0) return;
		setError("");
		setOpening(true);
		const ids = targets.map(([target]) => ++loadId.current[target]);
		try {
			for (const [index, [target, file]] of targets.entries()) {
				const picture = await openPicture(file);
				if (ids[index] !== loadId.current[target]) return;
				setResult(null);
				setPictures((current) => (target === 0 ? [picture, current[1]] : [current[0], picture]));
			}
		} catch (reason) {
			setError(errorMessage(reason));
		} finally {
			setOpening(false);
		}
	};
	const clear = (slot: Slot) => {
		loadId.current[slot]++;
		setResult(null);
		setPictures((current) => (slot === 0 ? [null, current[1]] : [current[0], null]));
	};

	const slideTo = (event: React.PointerEvent) => {
		const box = event.currentTarget.getBoundingClientRect();
		setSplit(Math.round(Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100)) * 10) / 10);
	};

	const save = () => {
		viewRef.current?.toBlob((blob) => {
			if (blob) saveBlob(blob, mode === "difference" ? "difference.png" : "comparison.png");
			else setError("This browser could not save a picture of this size.");
		}, "image/png");
	};

	const dropzone = (slot: Slot) => (
		<ToolDropzone
			title={SLOT_TITLE[slot]}
			subtitle={slot === 0 ? "Before, or the original. You can choose both at once." : "After, or the changed version"}
			accept={ACCEPT}
			multiple={!first && !second}
			enablePaste={slot === (first ? 1 : 0)}
			disabled={opening}
			onFiles={(files) => void load(slot, files)}
			className="p-5 md:p-6"
		/>
	);

	return (
		<ToolShell>
			<ToolPanel>
				<div className="grid gap-4 sm:grid-cols-2">
					{([0, 1] as const).map((slot) => {
						const picture = pictures[slot];
						return (
							<div key={slot} className="min-w-0">
								{picture ? (
									<ToolFileBar>
										<span className="min-w-0 break-all">
											{SLOT_TITLE[slot]}: <strong className="text-(--color-text-primary)">{picture.name}</strong> · {picture.width} × {picture.height} px
										</span>
										<Button type="button" variant="ghost" size="sm" onClick={() => clear(slot)} aria-label={`Change ${SLOT_TITLE[slot].toLowerCase()}`}>
											<Trash2 aria-hidden="true" className="h-4 w-4" />
											Change
										</Button>
									</ToolFileBar>
								) : (
									dropzone(slot)
								)}
							</div>
						);
					})}
				</div>
				{error && (
					<p role="alert" className="break-words text-sm text-(--color-text-error)">
						{error}
					</p>
				)}
				{isDifferentSize && mode !== "side" && (
					<p className="text-sm text-(--color-text-warning)">
						The pictures have different sizes. The second one is stretched to {first?.width} × {first?.height} px here, so
						scaling alone causes differences.
					</p>
				)}
			</ToolPanel>

			{first && second && (
				<ToolPanel>
					<ToolModeTabs ariaLabel="How to compare" tabs={MODES} value={mode} onChange={(value) => setMode(value as Mode)} />
					<div className="space-y-4">
						<div className="flex justify-center">
							<div
								className={`relative max-w-full ${mode === "slider" ? "cursor-ew-resize touch-pan-y select-none" : ""}`}
								onPointerDown={(event) => {
									if (mode !== "slider") return;
									isDragging.current = true;
									event.currentTarget.setPointerCapture(event.pointerId);
									slideTo(event);
								}}
								onPointerMove={(event) => {
									if (isDragging.current) slideTo(event);
								}}
								onPointerUp={() => {
									isDragging.current = false;
								}}
								onPointerCancel={() => {
									isDragging.current = false;
								}}
							>
								<canvas
									ref={viewRef}
									role="img"
									aria-label={
										mode === "slider"
											? `${first.name} on the left of the line, ${second.name} on the right`
											: mode === "difference"
												? "Difference picture: equal pixels are black"
												: `${first.name} next to ${second.name}`
									}
									className="sopkit-checker block h-auto max-h-[70vh] max-w-full"
								/>
								{mode === "slider" && (
									<span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.5)]" style={{ left: `${split}%` }}>
										<span className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-black/70 text-white">
											<ArrowLeftRight className="h-4 w-4" />
										</span>
									</span>
								)}
							</div>
						</div>

						{mode === "slider" && (
							<div>
								<label htmlFor={splitId} className="flex justify-between text-sm font-medium">
									<span>Dividing line</span>
									<span className="tabular-nums">{Math.round(split)}% from the left</span>
								</label>
								<input id={splitId} type="range" min={0} max={100} step={0.5} value={split} onChange={(event) => setSplit(Number(event.target.value))} className={RANGE_CLASS} />
							</div>
						)}

						{mode === "difference" && (
							<>
								<div role="status">
									{result &&
										(result.different === 0 ? (
											<p className="font-semibold">
												{result.largest === 0
													? "The pictures are identical, pixel for pixel."
													: `No pixel differs by more than ${tolerance}. The largest difference is ${result.largest} of 255.`}
											</p>
										) : (
											<dl className="grid gap-3 text-sm sm:grid-cols-3">
												<div>
													<dt className="text-(--color-text-secondary)">Pixels that differ</dt>
													<dd className="font-semibold">
														{result.different.toLocaleString("en-US")} of {result.total.toLocaleString("en-US")} ({shareLabel(result.different, result.total)})
													</dd>
												</div>
												<div>
													<dt className="text-(--color-text-secondary)">Largest difference</dt>
													<dd className="font-semibold">{result.largest} of 255</dd>
												</div>
												{result.box && (
													<div>
														<dt className="text-(--color-text-secondary)">Where</dt>
														<dd className="font-semibold">
															{result.box.width} × {result.box.height} px area, {result.box.x} from the left, {result.box.y} from the top
														</dd>
													</div>
												)}
											</dl>
										))}
								</div>
								<div className="space-y-3">
									<ToolSectionTitle icon={<Settings2 aria-hidden="true" className="h-4 w-4" />} title="Difference settings" />
									<div>
										<label htmlFor={toleranceId} className="flex justify-between text-sm font-medium">
											<span>Ignore differences up to</span>
											<span className="tabular-nums">{tolerance} of 255</span>
										</label>
										<input id={toleranceId} type="range" min={0} max={64} value={tolerance} onChange={(event) => setTolerance(Number(event.target.value))} className={RANGE_CLASS} />
										<p className="text-xs text-(--color-text-secondary)">Raise this when one file is a JPG: its compression changes almost every pixel a little.</p>
									</div>
									<div>
										<label htmlFor={boostId} className="flex justify-between text-sm font-medium">
											<span>Brighten the difference picture</span>
											<span className="tabular-nums">× {boost}</span>
										</label>
										<input id={boostId} type="range" min={1} max={32} value={boost} onChange={(event) => setBoost(Number(event.target.value))} className={RANGE_CLASS} />
									</div>
								</div>
							</>
						)}

						<div className={DS.actionRow}>
							<Button type="button" variant="outline" onClick={() => {
								setResult(null);
								setPictures([second, first]);
							}}>
								<ArrowLeftRight aria-hidden="true" className="h-4 w-4" />
								Swap pictures
							</Button>
							<Button type="button" onClick={save}>
								<Download aria-hidden="true" className="h-4 w-4" />
								Save this view as PNG
							</Button>
						</div>
					</div>
				</ToolPanel>
			)}
		</ToolShell>
	);
}

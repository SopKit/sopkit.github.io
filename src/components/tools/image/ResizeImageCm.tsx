"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowLeftRight, Download, FileImage, Ruler, Trash2 } from "lucide-react";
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
import { readDensity } from "@/lib/image/density";
import {
	baseName,
	decodePhoto,
	drawToSize,
	encodeForPrint,
	type FitShape,
	looksLikeImage,
	type PrintFormat,
	saveBlob,
	toBlob,
} from "@/lib/image/print-render";
import {
	convertLength,
	coverCrop,
	DPI_CHOICES,
	effectiveDpi,
	formatLength,
	fromPixels,
	type LengthUnit,
	MAX_PRINT_DPI,
	MIN_PRINT_DPI,
	parseLength,
	SIZE_PRESETS,
	sizeProblem,
	toPixels,
	UNIT_LABEL,
} from "@/lib/image/print-size";
import { type Drawable, drawableSize, errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";
import { cn } from "@/lib/utils";

type Shape = "keep" | FitShape;

const DEFAULT_SIZE: Record<LengthUnit, [string, string]> = {
	cm: ["3.5", "4.5"],
	mm: ["35", "45"],
	inch: ["2", "2"],
	px: ["600", "600"],
};

const SHAPES: { value: Shape; label: string }[] = [
	{ value: "crop", label: "Crop the edges" },
	{ value: "pad", label: "Add white bars" },
	{ value: "keep", label: "Keep its proportions" },
	{ value: "stretch", label: "Stretch it" },
];

export const SELECT_CLASS =
	"block h-11 w-full rounded-(--radius-element) border border-(--color-border-emphasized) bg-(--color-background-surface) px-3 text-base sm:text-sm text-(--color-text-primary) focus-visible:outline-2 focus-visible:outline-(--color-accent)";

interface Photo {
	image: Drawable;
	name: string;
	bytes: number;
	width: number;
	height: number;
}

interface Result {
	blob: Blob;
	url: string;
	name: string;
	width: number;
	height: number;
	quality: number;
	format: PrintFormat;
	fits: boolean;
	/** Read back from the finished file, not assumed. */
	taggedDpi: number | null;
	dpi: number;
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

interface Props {
	defaultUnit?: LengthUnit;
	defaultDpi?: string;
}

export default function ResizeImageCm({ defaultUnit = "cm", defaultDpi = "300" }: Props = {}) {
	const [photo, setPhoto] = useState<Photo | null>(null);
	const [loadError, setLoadError] = useState("");
	const [unit, setUnit] = useState<LengthUnit>(defaultUnit);
	const [widthText, setWidthText] = useState(DEFAULT_SIZE[defaultUnit][0]);
	const [heightText, setHeightText] = useState(DEFAULT_SIZE[defaultUnit][1]);
	const [driver, setDriver] = useState<"width" | "height">("width");
	const [shape, setShape] = useState<Shape>("crop");
	const [cropPosition, setCropPosition] = useState(50);
	const [dpiChoice, setDpiChoice] = useState(defaultDpi);
	const [customDpi, setCustomDpi] = useState("250");
	const [maxKb, setMaxKb] = useState("");
	const [format, setFormat] = useState<PrintFormat>("jpeg");
	const [result, setResult] = useState<Result | null>(null);
	const [working, setWorking] = useState(false);
	const [renderError, setRenderError] = useState("");
	const photoRef = useRef<Photo | null>(null);
	const loadId = useRef(0);
	const cropId = useId();

	useEffect(
		() => () => {
			if (photoRef.current) releaseDrawable(photoRef.current.image);
		},
		[],
	);
	useEffect(() => {
		const url = result?.url;
		return () => {
			if (url) URL.revokeObjectURL(url);
		};
	}, [result?.url]);

	const dpi = Number(dpiChoice === "custom" ? customDpi : dpiChoice);
	const dpiError =
		Number.isInteger(dpi) && dpi >= MIN_PRINT_DPI && dpi <= MAX_PRINT_DPI
			? ""
			: `Use a whole number from ${MIN_PRINT_DPI} to ${MAX_PRINT_DPI}.`;
	const safeDpi = dpiError ? 300 : dpi;

	const lockRatio = shape === "keep" && photo !== null;
	const typed = { width: parseLength(widthText), height: parseLength(heightText) };
	const isLength = (value: number) => Number.isFinite(value) && value > 0;
	const widthError = !isLength(typed.width) && !(lockRatio && driver === "height") ? "Enter a number above zero." : "";
	const heightError = !isLength(typed.height) && !(lockRatio && driver === "width") ? "Enter a number above zero." : "";

	const target = useMemo(() => {
		if (dpiError || widthError || heightError) return null;
		if (lockRatio && photo) {
			const ratio = photo.width / photo.height;
			if (driver === "width") {
				const width = toPixels(typed.width, unit, dpi);
				return { width, height: Math.max(1, Math.round(width / ratio)) };
			}
			const height = toPixels(typed.height, unit, dpi);
			return { width: Math.max(1, Math.round(height * ratio)), height };
		}
		return { width: toPixels(typed.width, unit, dpi), height: toPixels(typed.height, unit, dpi) };
	}, [dpiError, widthError, heightError, lockRatio, photo, driver, typed.width, typed.height, unit, dpi]);

	const tooBig = target ? sizeProblem(target) : null;
	const shownWidth =
		lockRatio && driver === "height" && target ? formatLength(fromPixels(target.width, unit, safeDpi), unit) : widthText;
	const shownHeight =
		lockRatio && driver === "width" && target ? formatLength(fromPixels(target.height, unit, safeDpi), unit) : heightText;

	const limitKb = maxKb.trim() === "" ? null : parseLength(maxKb);
	const limitError = limitKb !== null && !(limitKb >= 1) ? "Enter 1 or more, or leave it empty for no limit." : "";
	const maxBytes = limitKb === null || limitError ? null : Math.floor(limitKb * 1000);

	const crop = photo && target ? coverCrop(photo, target, cropPosition / 100) : null;
	const realDpi =
		photo && target && crop
			? shape === "crop"
				? effectiveDpi(crop.width, target.width, safeDpi)
				: shape === "stretch"
					? Math.min(effectiveDpi(photo.width, target.width, safeDpi), effectiveDpi(photo.height, target.height, safeDpi))
					: Math.max(effectiveDpi(photo.width, target.width, safeDpi), effectiveDpi(photo.height, target.height, safeDpi))
			: null;

	const sizeName = `${parseLength(shownWidth)}x${parseLength(shownHeight)}${UNIT_LABEL[unit]}`;
	const targetWidth = target?.width;
	const targetHeight = target?.height;
	useEffect(() => {
		if (!photo || !targetWidth || !targetHeight || tooBig || limitError) {
			setResult(null);
			setWorking(false);
			return;
		}
		let cancelled = false;
		setWorking(true);
		setRenderError("");
		const timer = setTimeout(async () => {
			try {
				const canvas = drawToSize(
					photo.image,
					{ width: targetWidth, height: targetHeight },
					{
						fit: shape === "keep" ? "stretch" : shape,
						cropPosition: cropPosition / 100,
						background: format === "jpeg" || shape === "pad" ? "#ffffff" : null,
					},
				);
				const encoded = await encodeForPrint(canvas, format, dpi, maxBytes);
				if (cancelled) return;
				const blob = toBlob(encoded.data, format);
				setResult({
					blob,
					url: URL.createObjectURL(blob),
					name: `${baseName(photo.name)}-${sizeName}-${dpi}dpi.${format === "png" ? "png" : "jpg"}`,
					width: targetWidth,
					height: targetHeight,
					quality: encoded.quality,
					format,
					fits: encoded.fits,
					taggedDpi: readDensity(encoded.data)?.x ?? null,
					dpi,
				});
			} catch (error) {
				if (!cancelled) {
					setResult(null);
					setRenderError(errorMessage(error));
				}
			} finally {
				if (!cancelled) setWorking(false);
			}
		}, 200);
		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [photo, targetWidth, targetHeight, tooBig, limitError, shape, cropPosition, format, dpi, maxBytes, sizeName]);

	const openFiles = async (files: File[]) => {
		const file = files[0];
		if (!file) return;
		const id = ++loadId.current;
		if (!looksLikeImage(file)) {
			setLoadError(`${file.name} is not an image. Choose a JPG, PNG, WebP or HEIC photo.`);
			return;
		}
		setLoadError("");
		setWorking(true);
		try {
			const image = await decodePhoto(file);
			if (id !== loadId.current) {
				releaseDrawable(image);
				return;
			}
			if (photoRef.current) releaseDrawable(photoRef.current.image);
			const next: Photo = { image, name: file.name, bytes: file.size, ...drawableSize(image) };
			photoRef.current = next;
			setCropPosition(50);
			setPhoto(next);
		} catch (error) {
			if (id === loadId.current) {
				setLoadError(errorMessage(error));
				setWorking(false);
			}
		}
	};

	const clearPhoto = () => {
		loadId.current++;
		if (photoRef.current) releaseDrawable(photoRef.current.image);
		photoRef.current = null;
		setPhoto(null);
		setRenderError("");
	};

	const changeUnit = (next: LengthUnit) => {
		const convert = (text: string) => {
			const value = parseLength(text);
			return Number.isFinite(value) ? formatLength(convertLength(value, unit, next, safeDpi), next) : text;
		};
		setWidthText(convert(shownWidth));
		setHeightText(convert(shownHeight));
		setUnit(next);
	};

	const changeShape = (next: Shape) => {
		// Leaving "keep" hands over the size that was on screen.
		setWidthText(shownWidth);
		setHeightText(shownHeight);
		setShape(next);
	};

	const paper = (width: number, height: number, at: number) =>
		`${formatLength(fromPixels(width, "cm", at), "cm")} × ${formatLength(fromPixels(height, "cm", at), "cm")} cm`;

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						{photo ? (
							<ToolFileBar>
								<span className="min-w-0 break-all">
									<strong className="text-(--color-text-primary)">{photo.name}</strong> · {photo.width} × {photo.height} px ·{" "}
									{kb(photo.bytes)}
								</span>
								<Button variant="ghost" size="sm" onClick={clearPhoto}>
									<Trash2 aria-hidden="true" className="mr-1.5 h-4 w-4" />
									Remove photo
								</Button>
							</ToolFileBar>
						) : (
							<ToolDropzone
								title="Choose a photo or signature"
								subtitle="JPG, PNG, WebP or HEIC"
								accept="image/*,.heic,.heif"
								onFiles={openFiles}
								className="p-6 md:p-8"
							/>
						)}
						{loadError && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{loadError}
							</p>
						)}
					</ToolPanel>

					<ToolPanel>
						<ToolSectionTitle icon={<Ruler aria-hidden="true" className="h-4 w-4" />} title="Size on paper" />
						<div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
							<ToolField
								label={`Width (${UNIT_LABEL[unit]})`}
								inputMode="decimal"
								value={shownWidth}
								error={widthError}
								onChange={(e) => {
									setHeightText(shownHeight);
									setDriver("width");
									setWidthText(e.target.value);
								}}
							/>
							<ToolField
								label={`Height (${UNIT_LABEL[unit]})`}
								inputMode="decimal"
								value={shownHeight}
								error={heightError}
								onChange={(e) => {
									setWidthText(shownWidth);
									setDriver("height");
									setHeightText(e.target.value);
								}}
							/>
							<ToolField label="Unit" className="col-span-2 sm:col-span-1">
								<select value={unit} onChange={(e) => changeUnit(e.target.value as LengthUnit)} className={SELECT_CLASS}>
									<option value="cm">Centimeters</option>
									<option value="mm">Millimeters</option>
									<option value="inch">Inches</option>
									<option value="px">Pixels</option>
								</select>
							</ToolField>
						</div>

						<div role="group" aria-label="Common sizes" className="flex flex-wrap gap-2">
							{SIZE_PRESETS.map((preset) => {
								const active =
									unit === preset.unit && typed.width === preset.width && typed.height === preset.height && !lockRatio;
								return (
									<button
										key={preset.id}
										type="button"
										aria-pressed={active}
										onClick={() => {
											setUnit(preset.unit);
											setWidthText(String(preset.width));
											setHeightText(String(preset.height));
											if (shape === "keep") setShape("crop");
										}}
										className={cn(
											"min-h-9 rounded-(--radius-full) border px-3 text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)",
											active
												? "border-(--color-text-primary) bg-(--color-text-primary) font-semibold text-(--color-background-body)"
												: "border-(--color-border-emphasized) text-(--color-text-primary) hover:bg-(--color-background-muted)",
										)}
									>
										{preset.label}
									</button>
								);
							})}
							<button
								type="button"
								onClick={() => {
									setWidthText(shownHeight);
									setHeightText(shownWidth);
									if (shape === "keep") setDriver(driver === "width" ? "height" : "width");
								}}
								className="inline-flex min-h-9 items-center gap-1.5 rounded-(--radius-full) border border-(--color-border-emphasized) px-3 text-xs text-(--color-text-primary) hover:bg-(--color-background-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
							>
								<ArrowLeftRight aria-hidden="true" className="h-3.5 w-3.5" />
								Swap width and height
							</button>
						</div>

						<div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", DS.panel.divider)}>
							<ToolField label="Resolution (DPI)" error={dpiChoice === "custom" ? "" : dpiError}>
								<select value={dpiChoice} onChange={(e) => setDpiChoice(e.target.value)} className={SELECT_CLASS}>
									{DPI_CHOICES.map((value) => (
										<option key={value} value={String(value)}>
											{value} DPI{value === 300 ? " (print)" : value === 72 ? " (screen)" : ""}
										</option>
									))}
									<option value="custom">Other…</option>
								</select>
							</ToolField>
							{dpiChoice === "custom" && (
								<ToolField
									label="Your DPI"
									inputMode="numeric"
									value={customDpi}
									error={dpiError}
									onChange={(e) => setCustomDpi(e.target.value)}
								/>
							)}
							<ToolField label="If the photo has another shape">
								<select value={shape} onChange={(e) => changeShape(e.target.value as Shape)} className={SELECT_CLASS}>
									{SHAPES.map((option) => (
										<option key={option.value} value={option.value}>
											{option.label}
										</option>
									))}
								</select>
							</ToolField>
							<ToolField label="Save as">
								<select value={format} onChange={(e) => setFormat(e.target.value as PrintFormat)} className={SELECT_CLASS}>
									<option value="jpeg">JPG</option>
									<option value="png">PNG (lossless, larger file)</option>
								</select>
							</ToolField>
							{format === "jpeg" && (
								<ToolField
									label="Largest file size in KB (optional)"
									inputMode="decimal"
									placeholder="No limit"
									value={maxKb}
									error={limitError}
									onChange={(e) => setMaxKb(e.target.value)}
								/>
							)}
						</div>

						{shape === "crop" && crop?.cuts && (
							<div className="space-y-1.5">
								<label htmlFor={cropId} className="text-sm font-medium text-(--color-text-primary)">
									{crop.cuts === "sides" ? "Which part to keep: left to right" : "Which part to keep: top to bottom"}
								</label>
								<input
									id={cropId}
									type="range"
									min={0}
									max={100}
									value={cropPosition}
									onChange={(e) => setCropPosition(Number(e.target.value))}
									className="h-8 w-full cursor-pointer accent-(--color-text-primary)"
								/>
							</div>
						)}
					</ToolPanel>
				</ToolGridMain>

				<ToolGridSide>
					<ToolPanel aria-busy={working}>
						<ToolSectionTitle icon={<FileImage aria-hidden="true" className="h-4 w-4" />} title="Result" />
						{target && !tooBig && (
							<p className="text-sm text-(--color-text-secondary)">
								<strong className="block text-lg text-(--color-text-primary)">
									{target.width} × {target.height} px
								</strong>
								{unit === "px"
									? `prints ${paper(target.width, target.height, safeDpi)} at ${safeDpi} DPI`
									: `is ${shownWidth || "?"} × ${shownHeight || "?"} ${UNIT_LABEL[unit]} at ${safeDpi} DPI`}
							</p>
						)}
						{(tooBig || renderError) && (
							<p role="alert" className="text-sm text-(--color-text-error)">
								{tooBig || renderError}
							</p>
						)}
						{!photo && !tooBig && (
							<p className="text-sm text-(--color-text-secondary)">Choose a photo and it is resized to this size straight away.</p>
						)}
						{photo && !tooBig && !renderError && (
							<>
								<ToolPreviewFrame className="flex min-h-40 items-center justify-center">
									{result ? (
										// eslint-disable-next-line @next/next/no-img-element
										<img
											src={result.url}
											alt={`Resized photo, ${result.width} by ${result.height} pixels`}
											className={cn("max-h-72 max-w-full border border-(--color-border) object-contain", working && "opacity-50")}
										/>
									) : (
										<span className="text-sm text-(--color-text-secondary)">{working ? "Resizing…" : ""}</span>
									)}
								</ToolPreviewFrame>
								<div role="status" className="space-y-3">
									{result && !working && (
										<>
											<dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
												<div>
													<dt className="text-xs text-(--color-text-secondary)">File size</dt>
													<dd className="font-semibold">{kb(result.blob.size)}</dd>
												</div>
												<div>
													<dt className="text-xs text-(--color-text-secondary)">DPI stored in the file</dt>
													<dd className="font-semibold">{result.taggedDpi === null ? "None" : Math.round(result.taggedDpi)}</dd>
												</div>
												<div>
													<dt className="text-xs text-(--color-text-secondary)">Prints at</dt>
													<dd className="font-semibold">{paper(result.width, result.height, result.dpi)}</dd>
												</div>
												{result.format === "jpeg" && (
													<div>
														<dt className="text-xs text-(--color-text-secondary)">JPG quality</dt>
														<dd className="font-semibold">{result.quality} of 100</dd>
													</div>
												)}
											</dl>
											{!result.fits && (
												<p role="alert" className="text-sm text-(--color-text-error)">
													This size cannot go under {maxKb} KB: at the lowest quality it is still {kb(result.blob.size)}. Lower the DPI or
													the size.
												</p>
											)}
											{result.fits && result.format === "jpeg" && result.quality < 40 && (
												<p className="text-sm text-(--color-text-warning)">
													The size limit forces heavy compression, so expect visible blocks. A lower DPI will look cleaner at the same
													file size.
												</p>
											)}
											{realDpi !== null && realDpi < safeDpi * 0.95 && (
												<p className="text-sm text-(--color-text-warning)">
													Your photo is smaller than this, so it was enlarged. It holds about {Math.round(realDpi)} DPI of real detail at
													this size.
												</p>
											)}
										</>
									)}
								</div>
								<Button
									size="lg"
									className="w-full"
									disabled={!result || working}
									onClick={() => result && saveBlob(result.blob, result.name)}
								>
									<Download aria-hidden="true" className="mr-2 h-4 w-4" />
									{format === "png" ? "Download PNG" : "Download JPG"}
								</Button>
							</>
						)}
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

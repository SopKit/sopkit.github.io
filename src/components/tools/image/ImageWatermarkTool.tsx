"use client";

import { ChevronLeft, ChevronRight, Download, Stamp } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	DS,
	ToolDropzone,
	ToolField,
	ToolFileList,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import type { Size } from "@/lib/image/crop-box";
import { looksLikeImage, saveBlob } from "@/lib/image/print-render";
import { errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";
import { FONT_OPTIONS, FONTS, type FontName } from "@/lib/image/text-draw";
import { PLACES, type Place, placeMarks } from "@/lib/image/watermark-layout";
import { cn } from "@/lib/utils";
import { ErrorText, RangeField, SaveOptions, SelectField } from "./editing/controls";
import { PictureStage } from "./editing/PictureStage";
import { chosenFormat, editedName, encodePicture, formatBytes, makeCanvas, type Photo, type SaveChoice, type Saved, sizeText } from "./editing/photo-io";
import { readPhoto, usePhoto } from "./editing/use-photo";

interface Look {
	kind: "text" | "logo";
	text: string;
	font: FontName;
	color: string;
	place: Place;
	/** Width of the mark in percent of the picture's width. */
	share: number;
	opacity: number;
	angle: number;
	/** Distance from the edges in percent of the shorter side. */
	margin: number;
	/** Space between tiled marks in percent of the mark's width. */
	gap: number;
}

const START: Look = {
	kind: "text",
	text: "© Your name",
	font: "sans",
	color: "#ffffff",
	place: "bottom-right",
	share: 30,
	opacity: 60,
	angle: 0,
	margin: 4,
	gap: 60,
};

const PLACE_OPTIONS = [...PLACES, ["tile", "Repeated over the whole photo"]] as const;

/** Draws the watermark in picture pixels. */
function stamp(ctx: CanvasRenderingContext2D, picture: Size, look: Look, logo: Photo | null) {
	const target = (picture.width * look.share) / 100;
	let mark: Size;
	let fontSize = 0;
	const text = look.text.trim();
	if (look.kind === "logo") {
		if (!logo) return;
		mark = { width: target, height: (target * logo.height) / logo.width };
	} else {
		if (!text) return;
		ctx.font = `bold 100px ${FONTS[look.font]}`;
		// Short words would get huge letters, so they stop at a quarter of the picture's height.
		fontSize = Math.min((100 * target) / Math.max(1, ctx.measureText(text).width), picture.height / 4);
		ctx.font = `bold ${fontSize}px ${FONTS[look.font]}`;
		mark = { width: ctx.measureText(text).width, height: fontSize * 1.2 };
	}
	ctx.save();
	ctx.globalAlpha = look.opacity / 100;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	for (const at of placeMarks(picture, mark, look.place, look.angle, look.margin, look.gap)) {
		ctx.save();
		ctx.translate(at.x, at.y);
		ctx.rotate((look.angle * Math.PI) / 180);
		if (look.kind === "logo" && logo) {
			ctx.drawImage(logo.image, -mark.width / 2, -mark.height / 2, mark.width, mark.height);
		} else {
			// A thin dark edge keeps light text readable on light parts, and the other way round.
			const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(look.color.slice(i, i + 2), 16));
			ctx.lineJoin = "round";
			ctx.lineWidth = fontSize * 0.05;
			ctx.strokeStyle = r * 0.3 + g * 0.59 + b * 0.11 > 140 ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.45)";
			ctx.strokeText(text, 0, 0);
			ctx.fillStyle = look.color;
			ctx.fillText(text, 0, 0);
		}
		ctx.restore();
	}
	ctx.restore();
}

export default function ImageWatermarkTool() {
	const [files, setFiles] = useState<File[]>([]);
	const [shownIndex, setShownIndex] = useState(0);
	const [look, setLook] = useState<Look>(START);
	const [choice, setChoice] = useState<SaveChoice>("same");
	const [quality, setQuality] = useState(92);
	const [status, setStatus] = useState("");
	const [failure, setFailure] = useState("");
	const [isSaving, setIsSaving] = useState(false);
	const isGone = useRef(false);

	const shown = usePhoto();
	const logo = usePhoto();
	const index = Math.min(shownIndex, files.length - 1);
	const shownFile = files[index];
	// While the next photo is being opened, or could not be, the last one stays loaded but is not shown.
	const photo = shown.photo && shown.photo.file === shownFile ? shown.photo : null;

	const { open: openShown, remove: closeShown } = shown;
	useEffect(() => {
		if (shownFile) void openShown([shownFile]);
		else closeShown();
	}, [shownFile, openShown, closeShown]);
	useEffect(() => {
		isGone.current = false;
		return () => {
			isGone.current = true;
		};
	}, []);

	const change = (changes: Partial<Look>) => {
		setLook((current) => ({ ...current, ...changes }));
		setStatus("");
	};

	const logoPhoto = logo.photo;
	const paint = useCallback(
		(ctx: CanvasRenderingContext2D, scale: number) => {
			if (!photo) return;
			ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
			ctx.save();
			ctx.scale(scale, scale);
			ctx.drawImage(photo.image, 0, 0, photo.width, photo.height);
			stamp(ctx, photo, look, logoPhoto);
			ctx.restore();
		},
		[photo, look, logoPhoto],
	);

	const addFiles = (incoming: File[]) => {
		const usable = incoming.filter(looksLikeImage);
		setFailure(usable.length < incoming.length ? `${incoming.length - usable.length} of the files are not pictures and were left out.` : "");
		setFiles((current) => [...current, ...usable]);
		setStatus("");
	};

	const isReady = look.kind === "text" ? look.text.trim() !== "" : logoPhoto !== null;

	const save = async () => {
		if (files.length === 0 || !isReady) return;
		setIsSaving(true);
		setFailure("");
		setStatus("");
		trackToolAction("image-watermark", "start");
		const results: Saved[] = [];
		const failed: string[] = [];
		let lastSize = "";
		try {
			for (const [position, file] of files.entries()) {
				if (isGone.current) return;
				if (files.length > 1) setStatus(`Photo ${position + 1} of ${files.length}`);
				try {
					const picture = await readPhoto(file);
					try {
						const { canvas, ctx } = makeCanvas(picture);
						ctx.drawImage(picture.image, 0, 0, picture.width, picture.height);
						stamp(ctx, picture, look, logoPhoto);
						results.push(await encodePicture(canvas, editedName(file, "watermarked"), chosenFormat(choice, file), quality));
						lastSize = sizeText(canvas);
					} finally {
						releaseDrawable(picture.image);
					}
				} catch (reason) {
					failed.push(errorMessage(reason));
				}
			}
			if (results.length === 1) {
				saveBlob(results[0].blob, results[0].name);
				setStatus(`Saved ${results[0].name}: ${lastSize}, ${formatBytes(results[0].blob.size)}.`);
			} else if (results.length > 1) {
				const { makeZip } = await import("@/lib/files/zip-write");
				const files: { path: string; file: Blob }[] = [];
				const used = new Set<string>();
				for (const { blob, name } of results) {
					let unique = name;
					for (let copy = 2; used.has(unique); copy++) unique = name.replace(/(\.\w+)$/, `-${copy}$1`);
					used.add(unique);
					files.push({ path: unique, file: blob });
				}
				const archive = await makeZip(files);
				saveBlob(archive, "watermarked-photos.zip");
				setStatus(`Saved ${results.length} photos in watermarked-photos.zip, ${formatBytes(archive.size)}.`);
			} else {
				setStatus("");
			}
			if (failed.length > 0) setFailure(failed.join(" "));
			trackToolAction("image-watermark", results.length > 0 ? "download" : "error");
		} catch (reason) {
			setStatus("");
			setFailure(errorMessage(reason));
			trackToolAction("image-watermark", "error");
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						{photo && (
							<PictureStage size={photo} paint={paint} boxes={[]} label="Photo with watermark" help={`${photo.file.name}, ${sizeText(photo)}`} />
						)}
						{files.length > 1 && (
							<div className="flex items-center justify-center gap-3 text-sm">
								<Button type="button" size="icon" variant="outline" aria-label="Previous photo" disabled={index <= 0} onClick={() => setShownIndex(index - 1)}>
									<ChevronLeft aria-hidden="true" className="h-4 w-4" />
								</Button>
								<span className="tabular-nums">
									{index + 1} of {files.length}
								</span>
								<Button type="button" size="icon" variant="outline" aria-label="Next photo" disabled={index >= files.length - 1} onClick={() => setShownIndex(index + 1)}>
									<ChevronRight aria-hidden="true" className="h-4 w-4" />
								</Button>
							</div>
						)}
						<ToolDropzone
							title={files.length === 0 ? "Choose photos to watermark" : "Add more photos"}
							subtitle="One or many, in JPG, PNG, WebP or HEIC"
							accept="image/*,.heic,.heif"
							multiple
							disabled={isSaving}
							onFiles={addFiles}
						/>
						<ToolFileList files={files} disabled={isSaving} onChange={setFiles} />
						<ErrorText>{shown.error || failure}</ErrorText>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<Stamp aria-hidden="true" className="h-4 w-4" />} title="Watermark" />
						<ToolModeTabs
							ariaLabel="Kind of watermark"
							tabs={[
								{ value: "text", label: "Text" },
								{ value: "logo", label: "Logo" },
							]}
							value={look.kind}
							onChange={(kind) => change({ kind: kind as Look["kind"] })}
						/>
						{look.kind === "text" ? (
							<div className="space-y-4">
								<ToolField label="Text" value={look.text} onChange={(event) => change({ text: event.target.value })} />
								<div className="grid grid-cols-2 gap-3">
									<SelectField label="Font" value={look.font} options={FONT_OPTIONS} onChange={(font) => change({ font })} />
									<ToolField label="Color" type="color" value={look.color} onChange={(event) => change({ color: event.target.value })} />
								</div>
							</div>
						) : (
							<div className="space-y-2">
								<ToolDropzone
									title={logoPhoto ? "Choose another logo" : "Choose your logo"}
									subtitle={logoPhoto ? `${logoPhoto.file.name}, ${sizeText(logoPhoto)}` : "A PNG with a transparent background works best"}
									accept="image/*"
									enablePaste={false}
									className="p-5 md:p-5"
									onFiles={(incoming) => {
										void logo.open(incoming);
										setStatus("");
									}}
								/>
								<ErrorText>{logo.error}</ErrorText>
							</div>
						)}
						<div className={cn("space-y-3", DS.panel.divider)}>
							<SelectField label="Position" value={look.place} options={PLACE_OPTIONS} onChange={(place) => change({ place, ...(place === "tile" && look.angle === 0 ? { angle: -30 } : {}) })} />
							<RangeField label="Size, share of the photo's width" value={look.share} min={5} max={100} unit="%" onChange={(share) => change({ share })} />
							<RangeField label="Opacity" value={look.opacity} min={5} max={100} unit="%" onChange={(opacity) => change({ opacity })} />
							<RangeField label="Angle" value={look.angle} min={-90} max={90} unit="°" onChange={(angle) => change({ angle })} />
							{look.place === "tile" ? (
								<RangeField label="Space between copies" value={look.gap} min={10} max={300} unit="%" onChange={(gap) => change({ gap })} />
							) : (
								look.place !== "center" && <RangeField label="Distance from the edge" value={look.margin} min={0} max={25} unit="%" onChange={(margin) => change({ margin })} />
							)}
						</div>
						<div className={cn("space-y-4", DS.panel.divider)}>
							<SaveOptions file={shownFile ?? null} choice={choice} quality={quality} onChoice={setChoice} onQuality={setQuality} />
						</div>
						<Button type="button" size="lg" className="w-full" disabled={files.length === 0 || !isReady || isSaving} onClick={() => void save()}>
							<Download aria-hidden="true" className="h-4 w-4" />
							{isSaving ? "Working" : files.length > 1 ? `Download ${files.length} photos` : "Download photo"}
						</Button>
						{files.length > 0 && !isReady && (
							<p className="text-sm text-(--color-text-secondary)">{look.kind === "text" ? "Type the watermark text first." : "Choose a logo first."}</p>
						)}
						<p role="status" className="break-words text-sm text-(--color-text-secondary) empty:hidden">
							{status}
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

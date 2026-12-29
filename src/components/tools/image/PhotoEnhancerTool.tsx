"use client";

import { Download, Eye, RotateCcw, SlidersHorizontal, Wand2 } from "lucide-react";
import { useCallback, useState } from "react";
import { DS, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle, ToolShell } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import type { Size } from "@/lib/image/crop-box";
import { type Adjustments, autoAdjust, isNeutral, NEUTRAL } from "@/lib/image/photo-adjust";
import { saveBlob } from "@/lib/image/print-render";
import { errorMessage } from "@/lib/image/resize-canvas";
import { cn } from "@/lib/utils";
import { AdjustControls } from "./editing/AdjustControls";
import { ErrorText, PhotoOpener, SaveOptions } from "./editing/controls";
import { adjustFull, adjustPreview } from "./editing/draw";
import { PictureStage, previewScale } from "./editing/PictureStage";
import { chosenFormat, editedName, encodePicture, formatBytes, makeCanvas, type Photo, type SaveChoice, sizeText } from "./editing/photo-io";
import { usePhoto } from "./editing/use-photo";

/** Slider values from the light in the photo, read from a small copy of it. */
function readAuto(photo: Photo): Adjustments {
	const scale = Math.min(1, 400 / Math.max(photo.width, photo.height));
	const { canvas, ctx } = makeCanvas({ width: photo.width * scale, height: photo.height * scale });
	ctx.drawImage(photo.image, 0, 0, canvas.width, canvas.height);
	return autoAdjust(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
}

export default function PhotoEnhancerTool() {
	const [adjustments, setAdjustments] = useState<Adjustments>(NEUTRAL);
	const [showOriginal, setShowOriginal] = useState(false);
	const [choice, setChoice] = useState<SaveChoice>("same");
	const [quality, setQuality] = useState(92);
	const [status, setStatus] = useState("");
	const [isSaving, setIsSaving] = useState(false);

	const { photo, isLoading, error, setError, open, remove } = usePhoto(() => {
		setAdjustments(NEUTRAL);
		setShowOriginal(false);
		setStatus("");
	});
	const size: Size = photo ?? { width: 1, height: 1 };
	const isUnchanged = isNeutral(adjustments);

	const paint = useCallback(
		(ctx: CanvasRenderingContext2D) => {
			if (!photo) return;
			ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
			ctx.drawImage(photo.image, 0, 0, ctx.canvas.width, ctx.canvas.height);
			if (!showOriginal) adjustPreview(ctx.canvas, adjustments, photo);
		},
		[photo, adjustments, showOriginal],
	);

	const change = (next: Adjustments, note = "") => {
		setAdjustments(next);
		setShowOriginal(false);
		setStatus(note);
	};

	const enhance = () => {
		if (!photo) return;
		const next = readAuto(photo);
		const isLightFine = next.brightness === 100 && next.contrast === 100;
		change(
			next,
			isLightFine
				? "This photo already runs from dark to light, so only sharpness was raised."
				: `Set from the light in this photo: brightness ${next.brightness}%, contrast ${next.contrast}%, sharpness ${next.sharpness}.`,
		);
	};

	const save = async () => {
		if (!photo) return;
		setIsSaving(true);
		setError("");
		setStatus("");
		trackToolAction("photo-enhancer", "start");
		try {
			const { canvas, ctx } = makeCanvas(photo);
			ctx.drawImage(photo.image, 0, 0, photo.width, photo.height);
			const result = await adjustFull(canvas, adjustments);
			const saved = await encodePicture(result, editedName(photo.file, "enhanced"), chosenFormat(choice, photo.file), quality);
			saveBlob(saved.blob, saved.name);
			setStatus(`Saved ${saved.name}: ${sizeText(result)}, ${formatBytes(saved.blob.size)}.`);
			trackToolAction("photo-enhancer", "download");
		} catch (reason) {
			setError(errorMessage(reason));
			trackToolAction("photo-enhancer", "error");
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<PhotoOpener photo={photo} isLoading={isLoading} title="Choose a photo to improve" onFiles={open} onRemove={remove} />
						{photo && (
							<>
								<PictureStage
									size={size}
									paint={paint}
									boxes={[]}
									label={showOriginal ? "Original photo" : "Photo with your settings"}
									help={
										showOriginal
											? "Showing the original."
											: previewScale(photo) < 1
												? "Shown smaller than it is. The file you download has every pixel of the original."
												: "Showing your settings."
									}
								/>
								<div className="flex justify-center">
									<Button type="button" variant={showOriginal ? "default" : "outline"} aria-pressed={showOriginal} disabled={isUnchanged} onClick={() => setShowOriginal(!showOriginal)}>
										<Eye aria-hidden="true" className="h-4 w-4" />
										Show original
									</Button>
								</div>
							</>
						)}
						<ErrorText>{error}</ErrorText>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<SlidersHorizontal aria-hidden="true" className="h-4 w-4" />} title="Adjustments" />
						<div className="flex flex-wrap gap-2">
							<Button type="button" className="flex-1" variant="secondary" disabled={!photo} onClick={enhance}>
								<Wand2 aria-hidden="true" className="h-4 w-4" />
								Auto fix
							</Button>
							<Button type="button" variant="outline" disabled={!photo || isUnchanged} onClick={() => change(NEUTRAL)}>
								<RotateCcw aria-hidden="true" className="h-4 w-4" />
								Reset
							</Button>
						</div>
						<AdjustControls value={adjustments} disabled={!photo} onChange={(key, value) => change({ ...adjustments, [key]: value })} />
						<div className={cn("space-y-4", DS.panel.divider)}>
							<SaveOptions file={photo?.file ?? null} choice={choice} quality={quality} onChoice={setChoice} onQuality={setQuality} />
						</div>
						<Button type="button" size="lg" className="w-full" disabled={!photo || isSaving} onClick={() => void save()}>
							<Download aria-hidden="true" className="h-4 w-4" />
							{isSaving ? "Saving" : "Download photo"}
						</Button>
						<p role="status" className="break-words text-sm text-(--color-text-secondary) empty:hidden">
							{status}
						</p>
					</ToolPanel>
				</ToolGridSide>
			</ToolGrid>
		</ToolShell>
	);
}

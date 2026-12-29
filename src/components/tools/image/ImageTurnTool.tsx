"use client";

import { Download, FlipHorizontal, FlipVertical, RotateCcw, RotateCw, Undo2 } from "lucide-react";
import { useCallback, useState } from "react";
import { DS, ToolField, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import { cleanSize, mirror, type Orientation, type Size, turnBy, turnedSize, UPRIGHT } from "@/lib/image/crop-box";
import { saveBlob } from "@/lib/image/print-render";
import { errorMessage } from "@/lib/image/resize-canvas";
import { cn } from "@/lib/utils";
import { ErrorText, PhotoOpener, RangeField, SaveOptions, SelectField } from "./editing/controls";
import { drawOriented, orientedSize } from "./editing/draw";
import { PictureStage } from "./editing/PictureStage";
import { chosenFormat, editedName, encodePicture, formatBytes, makeCanvas, type Photo, type SaveChoice, sizeText } from "./editing/photo-io";
import { usePhoto } from "./editing/use-photo";

type Corners = "crop" | "clear" | "color";
const CORNERS = [
	["crop", "Cut them off"],
	["clear", "Leave them empty"],
	["color", "Fill with a color"],
] as const satisfies readonly (readonly [Corners, string])[];

const isUpright = (o: Orientation) => o.turns === 0 && !o.flipX && !o.flipY && o.angle === 0;

const MIRRORED: Orientation = { ...UPRIGHT, flipX: true };

/** `rotate` opens a photo as it is; `flip` opens it already mirrored, because that is what the page is for. */
export function ImageTurnTool({ mode }: { mode: "rotate" | "flip" }) {
	const toolId = mode === "rotate" ? "image-rotate" : "image-flip";
	const start = mode === "rotate" ? UPRIGHT : MIRRORED;
	const [orientation, setOrientation] = useState<Orientation>(start);
	const [corners, setCorners] = useState<Corners>("crop");
	const [color, setColor] = useState("#ffffff");
	const [choice, setChoice] = useState<SaveChoice>("same");
	const [quality, setQuality] = useState(92);
	const [status, setStatus] = useState("");
	const [isSaving, setIsSaving] = useState(false);

	const { photo, isLoading, error, setError, open, remove } = usePhoto(() => {
		setOrientation(start);
		setStatus("");
	});

	const change = (next: Orientation) => {
		setOrientation(next);
		setStatus("");
	};

	const sizeOf = (picture: Photo): Size =>
		orientation.angle !== 0 && corners === "crop"
			? cleanSize(turnedSize(picture, orientation.turns * 90), orientation.angle)
			: orientedSize(picture, orientation);
	const size: Size = photo ? sizeOf(photo) : { width: 1, height: 1 };

	/** Draws the finished picture on a context whose canvas is `width` × `height` picture pixels. */
	const draw = useCallback(
		(ctx: CanvasRenderingContext2D, picture: Photo, width: number, height: number, scale: number) => {
			const full = orientedSize(picture, orientation);
			ctx.save();
			ctx.scale(scale, scale);
			if (orientation.angle !== 0 && corners === "color") {
				ctx.fillStyle = color;
				ctx.fillRect(0, 0, width, height);
			}
			ctx.translate((width - full.width) / 2, (height - full.height) / 2);
			drawOriented(ctx, picture, orientation);
			ctx.restore();
		},
		[orientation, corners, color],
	);

	const paint = useCallback(
		(ctx: CanvasRenderingContext2D, scale: number) => {
			if (photo) draw(ctx, photo, size.width, size.height, scale);
		},
		[photo, draw, size.width, size.height],
	);

	const save = async () => {
		if (!photo) return;
		setIsSaving(true);
		setError("");
		setStatus("");
		trackToolAction(toolId, "start");
		try {
			const { canvas, ctx } = makeCanvas(size);
			draw(ctx, photo, size.width, size.height, 1);
			const suffix = orientation.turns === 0 && orientation.angle === 0 ? "flipped" : "rotated";
			const saved = await encodePicture(canvas, editedName(photo.file, suffix), chosenFormat(choice, photo.file), quality);
			saveBlob(saved.blob, saved.name);
			setStatus(`Saved ${saved.name}: ${sizeText(canvas)}, ${formatBytes(saved.blob.size)}.`);
			trackToolAction(toolId, "download");
		} catch (reason) {
			setError(errorMessage(reason));
			trackToolAction(toolId, "error");
		} finally {
			setIsSaving(false);
		}
	};

	const turnButtons = (
		<div className="flex flex-wrap gap-2">
			<Button type="button" variant="outline" disabled={!photo} onClick={() => change(turnBy(orientation, -1))}>
				<RotateCcw aria-hidden="true" className="h-4 w-4" />
				Turn left
			</Button>
			<Button type="button" variant="outline" disabled={!photo} onClick={() => change(turnBy(orientation, 1))}>
				<RotateCw aria-hidden="true" className="h-4 w-4" />
				Turn right
			</Button>
		</div>
	);
	const flipButtons = (
		<div className="flex flex-wrap gap-2">
			<Button type="button" variant="outline" disabled={!photo} onClick={() => change(mirror(orientation, "x"))}>
				<FlipHorizontal aria-hidden="true" className="h-4 w-4" />
				Flip left-right
			</Button>
			<Button type="button" variant="outline" disabled={!photo} onClick={() => change(mirror(orientation, "y"))}>
				<FlipVertical aria-hidden="true" className="h-4 w-4" />
				Flip top-bottom
			</Button>
		</div>
	);
	const isUnchanged = photo !== null && isUpright(orientation) && choice === "same";

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<PhotoOpener
						photo={photo}
						isLoading={isLoading}
						title={mode === "rotate" ? "Choose a photo to turn" : "Choose a photo to mirror"}
						onFiles={open}
						onRemove={remove}
					/>
					{photo && (
						<PictureStage
							size={size}
							paint={paint}
							boxes={[]}
							label="Result"
							help={`This is what will be saved: ${sizeText(size)}.`}
						/>
					)}
					<ErrorText>{error}</ErrorText>
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<div>
						<ToolSectionTitle title={mode === "rotate" ? "Turn" : "Flip"} />
						{mode === "rotate" ? turnButtons : flipButtons}
					</div>
					<div>
						<ToolSectionTitle title={mode === "rotate" ? "Flip" : "Turn"} />
						{mode === "rotate" ? flipButtons : turnButtons}
					</div>
					<div className={cn("space-y-4", DS.panel.divider)}>
						<RangeField
							label="Straighten"
							value={orientation.angle}
							min={-45}
							max={45}
							step={0.5}
							unit="°"
							disabled={!photo}
							onChange={(angle) => change({ ...orientation, angle })}
						/>
						{orientation.angle !== 0 && (
							<SelectField
								label="Empty corners"
								value={corners}
								options={CORNERS}
								hint={corners === "clear" ? "Transparent in PNG and WebP, white in JPEG." : undefined}
								onChange={(next) => {
									setCorners(next);
									setStatus("");
								}}
							/>
						)}
						{orientation.angle !== 0 && corners === "color" && (
							<ToolField label="Corner color" type="color" value={color} onChange={(event) => setColor(event.target.value)} />
						)}
						<SaveOptions file={photo?.file ?? null} choice={choice} quality={quality} onChoice={setChoice} onQuality={setQuality} />
					</div>
					<div className="flex flex-wrap gap-2">
						<Button type="button" size="lg" className="flex-1" disabled={!photo || isSaving || isUnchanged} onClick={() => void save()}>
							<Download aria-hidden="true" className="h-4 w-4" />
							{isSaving ? "Saving" : "Download photo"}
						</Button>
						<Button type="button" size="lg" variant="outline" disabled={!photo || isUpright(orientation)} onClick={() => change(UPRIGHT)}>
							<Undo2 aria-hidden="true" className="h-4 w-4" />
							Undo all
						</Button>
					</div>
					{isUnchanged && <p className="text-sm text-(--color-text-secondary)">Nothing has changed yet. Turn, flip or straighten the photo first.</p>}
					<p role="status" className="break-words text-sm text-(--color-text-secondary) empty:hidden">
						{status}
					</p>
				</ToolPanel>
			</ToolGridSide>
		</ToolGrid>
	);
}

export const ImageRotateTool = () => <ImageTurnTool mode="rotate" />;
export const ImageFlipTool = () => <ImageTurnTool mode="flip" />;

"use client";

import { Crop, Download, FlipHorizontal, FlipVertical, RotateCcw, RotateCw } from "lucide-react";
import { useCallback, useState } from "react";
import {
	DS,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolPanel,
	ToolSectionTitle,
	ToolShell,
} from "@/components/tools/shared/design-system";
import { ErrorText, NumberField, PhotoOpener, SaveOptions, SelectField } from "@/components/tools/image/editing/controls";
import { drawOriented, orientedSize } from "@/components/tools/image/editing/draw";
import { PictureStage } from "@/components/tools/image/editing/PictureStage";
import { chosenFormat, editedName, encodePicture, formatBytes, makeCanvas, type SaveChoice, sizeText } from "@/components/tools/image/editing/photo-io";
import { usePhoto } from "@/components/tools/image/editing/use-photo";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import {
	type Box,
	largestBox,
	mirror,
	mirrorBox,
	type Orientation,
	parseRatio,
	type Size,
	snapBox,
	turnBox,
	turnBy,
	UPRIGHT,
	wholeBox,
} from "@/lib/image/crop-box";
import { drawToSize, saveBlob } from "@/lib/image/print-render";
import { errorMessage } from "@/lib/image/resize-canvas";
import { cn } from "@/lib/utils";

const SHAPES = [
	["free", "Free"],
	["original", "Same as the photo"],
	["1:1", "1:1 square"],
	["4:5", "4:5 portrait"],
	["3:4", "3:4 portrait"],
	["2:3", "2:3 portrait"],
	["9:16", "9:16 story"],
	["4:3", "4:3 landscape"],
	["3:2", "3:2 landscape"],
	["16:9", "16:9 landscape"],
	["custom", "Custom ratio"],
] as const;
type Shape = (typeof SHAPES)[number][0];

const ratioFor = (shape: Shape, custom: string, size: Size): number | null =>
	shape === "free" ? null : shape === "original" ? size.width / size.height : parseRatio(shape === "custom" ? custom : shape);

/** Most of the picture, so that the frame and its handles are easy to see and to grab. */
const firstBox = (size: Size): Box =>
	snapBox({ x: size.width * 0.1, y: size.height * 0.1, width: size.width * 0.8, height: size.height * 0.8 }, size);

export default function ImageCropTool() {
	const [orientation, setOrientation] = useState<Orientation>(UPRIGHT);
	const [box, setBox] = useState<Box>({ x: 0, y: 0, width: 1, height: 1 });
	const [shape, setShape] = useState<Shape>("free");
	const [custom, setCustom] = useState("5:7");
	const [resizeTo, setResizeTo] = useState(0);
	const [choice, setChoice] = useState<SaveChoice>("same");
	const [quality, setQuality] = useState(92);
	const [status, setStatus] = useState("");
	const [isSaving, setIsSaving] = useState(false);

	const { photo, isLoading, error, setError, open, remove } = usePhoto((next) => {
		const ratio = ratioFor(shape, custom, next);
		setOrientation(UPRIGHT);
		setBox(ratio === null ? firstBox(next) : snapBox(largestBox(wholeBox(next), ratio), next));
		setStatus("");
	});

	const size: Size = photo ? orientedSize(photo, orientation) : { width: 1, height: 1 };
	const ratio = ratioFor(shape, custom, size);
	const isCustomWrong = shape === "custom" && ratio === null;

	const paint = useCallback(
		(ctx: CanvasRenderingContext2D, scale: number) => {
			if (photo) drawOriented(ctx, photo, orientation, scale);
		},
		[photo, orientation],
	);

	const changeBox = (next: Box) => {
		setBox(snapBox(next, size));
		setStatus("");
	};
	const pickShape = (nextShape: Shape, nextCustom = custom) => {
		setShape(nextShape);
		setCustom(nextCustom);
		const next = ratioFor(nextShape, nextCustom, size);
		// The new shape is laid over the middle of the current frame's place, as large as the picture allows.
		if (next !== null) changeBox(largestBox(wholeBox(size), next));
	};
	/** With a fixed shape the other side follows; the frame shrinks if it would not fit. */
	const typeSide = (side: "width" | "height", value: number) => {
		if (ratio === null) {
			changeBox({ ...box, [side]: value });
			return;
		}
		const width = Math.min(side === "width" ? value : value * ratio, size.width, size.height * ratio);
		changeBox({ ...box, width, height: width / ratio });
	};
	const turn = (quarters: 1 | -1) => {
		const turned = { width: size.height, height: size.width };
		let next = box;
		let bounds = size;
		for (let i = 0; i < (quarters === 1 ? 1 : 3); i++) {
			next = turnBox(next, bounds);
			bounds = { width: bounds.height, height: bounds.width };
		}
		const kept = ratioFor(shape, custom, turned);
		setOrientation(turnBy(orientation, quarters));
		setBox(snapBox(kept === null ? next : largestBox(wholeBox(turned), kept), turned));
		setStatus("");
	};
	const flip = (axis: "x" | "y") => {
		setOrientation(mirror(orientation, axis));
		changeBox(mirrorBox(box, size, axis));
	};

	const outWidth = resizeTo > 0 ? resizeTo : box.width;
	const outHeight = Math.max(1, Math.round((outWidth * box.height) / box.width));

	const save = async () => {
		if (!photo) return;
		setIsSaving(true);
		setError("");
		setStatus("");
		trackToolAction("image-crop", "start");
		try {
			const { canvas, ctx } = makeCanvas(box);
			ctx.translate(-box.x, -box.y);
			drawOriented(ctx, photo, orientation);
			let result = canvas;
			if (resizeTo > 0 && outWidth !== box.width) {
				const bitmap = await createImageBitmap(canvas);
				makeCanvas({ width: outWidth, height: outHeight }); // checks the size before the work starts
				result = drawToSize(bitmap, { width: outWidth, height: outHeight }, { fit: "stretch", cropPosition: 0.5, background: null });
				bitmap.close();
			}
			const saved = await encodePicture(result, editedName(photo.file, "cropped"), chosenFormat(choice, photo.file), quality);
			saveBlob(saved.blob, saved.name);
			setStatus(`Saved ${saved.name}: ${sizeText(result)}, ${formatBytes(saved.blob.size)}.`);
			trackToolAction("image-crop", "download");
		} catch (reason) {
			setError(errorMessage(reason));
			trackToolAction("image-crop", "error");
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<ToolShell>
			<ToolGrid>
				<ToolGridMain>
					<ToolPanel>
						<PhotoOpener photo={photo} isLoading={isLoading} title="Choose a photo to crop" onFiles={open} onRemove={remove} />
						{photo && (
							<>
								<PictureStage
									size={size}
									paint={paint}
									boxes={[{ id: "crop", box, label: "Crop frame" }]}
									ratio={ratio}
									shadeOutside
									label="Photo with crop frame"
									help="Drag the frame to move it and the white squares to resize it. On a keyboard: arrow keys move, Shift with an arrow key resizes, Ctrl or Alt makes the steps one pixel."
									onChange={(_, next) => changeBox(next)}
								/>
								<div className="flex flex-wrap justify-center gap-2">
									<Button type="button" variant="outline" onClick={() => turn(-1)}>
										<RotateCcw aria-hidden="true" className="h-4 w-4" />
										Turn left
									</Button>
									<Button type="button" variant="outline" onClick={() => turn(1)}>
										<RotateCw aria-hidden="true" className="h-4 w-4" />
										Turn right
									</Button>
									<Button type="button" variant="outline" onClick={() => flip("x")}>
										<FlipHorizontal aria-hidden="true" className="h-4 w-4" />
										Flip left-right
									</Button>
									<Button type="button" variant="outline" onClick={() => flip("y")}>
										<FlipVertical aria-hidden="true" className="h-4 w-4" />
										Flip top-bottom
									</Button>
								</div>
							</>
						)}
						<ErrorText>{error}</ErrorText>
					</ToolPanel>
				</ToolGridMain>
				<ToolGridSide>
					<ToolPanel>
						<ToolSectionTitle icon={<Crop aria-hidden="true" className="h-4 w-4" />} title="Frame" />
						<SelectField label="Shape" value={shape} options={SHAPES} onChange={(next) => pickShape(next)} />
						{shape === "custom" && (
							<ToolField
								label="Ratio, width:height"
								value={custom}
								error={isCustomWrong ? "Type two numbers with a colon between them, for example 5:7." : undefined}
								onChange={(event) => pickShape("custom", event.target.value)}
							/>
						)}
						<div className="grid grid-cols-2 gap-3">
							<NumberField label="Width (px)" value={box.width} min={1} max={size.width} disabled={!photo} onChange={(value) => typeSide("width", value)} />
							<NumberField label="Height (px)" value={box.height} min={1} max={size.height} disabled={!photo} onChange={(value) => typeSide("height", value)} />
							<NumberField label="From the left" value={box.x} min={0} max={Math.max(0, size.width - box.width)} disabled={!photo} onChange={(x) => changeBox({ ...box, x })} />
							<NumberField label="From the top" value={box.y} min={0} max={Math.max(0, size.height - box.height)} disabled={!photo} onChange={(y) => changeBox({ ...box, y })} />
						</div>
						<div className={cn("space-y-4", DS.panel.divider)}>
							<NumberField
								label="Then resize to this width (0 = no)"
								value={resizeTo}
								min={0}
								max={16384}
								onChange={(value) => {
									setResizeTo(value);
									setStatus("");
								}}
							/>
							<SaveOptions file={photo?.file ?? null} choice={choice} quality={quality} onChoice={setChoice} onQuality={setQuality} />
						</div>
						{photo && (
							<p className="text-sm text-(--color-text-secondary)">
								The saved picture will be {outWidth} × {outHeight} px.
								{outWidth > box.width ? " That is larger than the frame, so it will look softer." : ""}
							</p>
						)}
						<Button type="button" size="lg" className="w-full" disabled={!photo || isSaving} onClick={() => void save()}>
							<Download aria-hidden="true" className="h-4 w-4" />
							{isSaving ? "Saving" : "Download cropped photo"}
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

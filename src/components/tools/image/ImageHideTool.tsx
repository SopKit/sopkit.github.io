"use client";

import { Download, EyeOff, Plus, Trash2 } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import {
	DS,
	ToolField,
	ToolGrid,
	ToolGridMain,
	ToolGridSide,
	ToolModeTabs,
	ToolPanel,
	ToolSectionTitle,
} from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import { type Box, type Size, snapBox, wholeBox } from "@/lib/image/crop-box";
import { type HideMethod, hidePixels, startingBlock } from "@/lib/image/hide-area";
import { saveBlob } from "@/lib/image/print-render";
import { errorMessage } from "@/lib/image/resize-canvas";
import { cn } from "@/lib/utils";
import { ErrorText, PhotoOpener, RangeField, SaveOptions, SelectField } from "./editing/controls";
import { PictureStage } from "./editing/PictureStage";
import { chosenFormat, editedName, encodePicture, formatBytes, makeCanvas, type SaveChoice, sizeText } from "./editing/photo-io";
import { usePhoto } from "./editing/use-photo";

interface Area {
	id: string;
	box: Box;
}

interface Cover {
	method: HideMethod;
	block: number;
	color: string;
}

const hexToRgb = (hex: string): [number, number, number] => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)) as [number, number, number];

/** Replaces the pixels of every area on a canvas that shows the picture at `scale`. */
function hideAreas(ctx: CanvasRenderingContext2D, areas: Box[], cover: Cover, scale: number) {
	const { width, height } = ctx.canvas;
	for (const area of areas) {
		// Rounded outwards, so no half-covered pixel is left at an edge.
		const x = Math.max(0, Math.floor(area.x * scale));
		const y = Math.max(0, Math.floor(area.y * scale));
		const right = Math.min(width, Math.ceil((area.x + area.width) * scale));
		const bottom = Math.min(height, Math.ceil((area.y + area.height) * scale));
		if (right <= x || bottom <= y) continue;
		const pixels = ctx.getImageData(x, y, right - x, bottom - y);
		hidePixels(pixels.data, pixels.width, pixels.height, cover.method, cover.block * scale, hexToRgb(cover.color));
		ctx.putImageData(pixels, x, y);
	}
}

const REDACT_METHODS = [
	["solid", "Solid color"],
	["pixelate", "Pixelate"],
	["blur", "Blur"],
] as const;

/** `redact` starts with solid boxes for secrets; `pixelate` starts with the whole picture in squares. */
export function ImageHideTool({ mode }: { mode: "redact" | "pixelate" }) {
	const toolId = mode === "redact" ? "image-redact" : "image-pixelate";
	const [areas, setAreas] = useState<Area[]>([]);
	const [activeId, setActiveId] = useState<string | null>(null);
	const [scope, setScope] = useState<"areas" | "whole">(mode === "redact" ? "areas" : "whole");
	const [method, setMethod] = useState<HideMethod>(mode === "redact" ? "solid" : "pixelate");
	const [block, setBlock] = useState(24);
	const [color, setColor] = useState("#000000");
	const [choice, setChoice] = useState<SaveChoice>("same");
	const [quality, setQuality] = useState(92);
	const [status, setStatus] = useState("");
	const [isSaving, setIsSaving] = useState(false);
	const nextId = useRef(1);

	const { photo, isLoading, error, setError, open, remove } = usePhoto((next) => {
		setAreas([]);
		setActiveId(null);
		// Twice as coarse when hiding things: at the finer size a face in a group photo can still be recognised.
		setBlock(Math.min(200, startingBlock(next.width, next.height) * (mode === "redact" ? 2 : 1)));
		setStatus("");
	});
	const size: Size = photo ?? { width: 1, height: 1 };

	const paint = useCallback(
		(ctx: CanvasRenderingContext2D, scale: number) => {
			if (!photo) return;
			ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
			ctx.drawImage(photo.image, 0, 0, ctx.canvas.width, ctx.canvas.height);
			const boxes = scope === "whole" ? [wholeBox(photo)] : areas.map((area) => area.box);
			hideAreas(ctx, boxes, { method, block, color }, scale);
		},
		[photo, scope, areas, method, block, color],
	);

	const addArea = (box: Box) => {
		const id = `area-${nextId.current++}`;
		setAreas((current) => [...current, { id, box }]);
		setActiveId(id);
		setStatus("");
	};
	const removeArea = (id: string) => {
		setAreas((current) => current.filter((area) => area.id !== id));
		setActiveId(null);
		setStatus("");
	};
	const addInMiddle = () => {
		// Each new one a little lower, so two in a row do not hide each other.
		const shift = (areas.length % 5) * 0.08;
		addArea(snapBox({ x: size.width * 0.35, y: size.height * (0.3 + shift), width: size.width * 0.3, height: size.height * 0.12 }, size));
	};

	const canSave = photo !== null && (scope === "whole" || areas.length > 0);

	const save = async () => {
		if (!photo) return;
		setIsSaving(true);
		setError("");
		setStatus("");
		trackToolAction(toolId, "start");
		try {
			const { canvas, ctx } = makeCanvas(photo);
			ctx.drawImage(photo.image, 0, 0, photo.width, photo.height);
			hideAreas(ctx, scope === "whole" ? [wholeBox(photo)] : areas.map((area) => area.box), { method, block, color }, 1);
			const suffix = method === "pixelate" ? "pixelated" : mode === "redact" ? "redacted" : "hidden";
			const saved = await encodePicture(canvas, editedName(photo.file, suffix), chosenFormat(choice, photo.file), quality);
			saveBlob(saved.blob, saved.name);
			setStatus(`Saved ${saved.name}: ${sizeText(canvas)}, ${formatBytes(saved.blob.size)}, without camera data or a hidden copy of the original.`);
			trackToolAction(toolId, "download");
		} catch (reason) {
			setError(errorMessage(reason));
			trackToolAction(toolId, "error");
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<PhotoOpener
						photo={photo}
						isLoading={isLoading}
						title={mode === "redact" ? "Choose a picture with something to hide" : "Choose a picture to pixelate"}
						onFiles={open}
						onRemove={remove}
					/>
					{photo && (
						<PictureStage
							size={size}
							paint={paint}
							boxes={scope === "whole" ? [] : areas.map((area, index) => ({ ...area, label: `Hidden area ${index + 1}` }))}
							activeId={activeId}
							label="Picture with hidden areas"
							help={
								scope === "whole"
									? "The whole picture is covered. Switch to Parts of it to choose what is hidden."
									: "Drag across the picture to cover something. Drag an area to move it, a white square to resize it. On a keyboard: arrow keys move, Shift with an arrow key resizes, Delete removes."
							}
							onActivate={setActiveId}
							onChange={(id, box) => {
								setAreas((current) => current.map((area) => (area.id === id ? { id, box } : area)));
								setStatus("");
							}}
							onDraw={scope === "areas" ? addArea : undefined}
							onRemove={removeArea}
						/>
					)}
					<ErrorText>{error}</ErrorText>
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<ToolSectionTitle icon={<EyeOff aria-hidden="true" className="h-4 w-4" />} title="What to hide" />
					{mode === "pixelate" && (
						<ToolModeTabs
							ariaLabel="Part of the picture"
							tabs={[
								{ value: "whole", label: "Whole picture" },
								{ value: "areas", label: "Parts of it" },
							]}
							value={scope}
							onChange={(value) => {
								setScope(value as "areas" | "whole");
								setStatus("");
							}}
						/>
					)}
					{scope === "areas" && (
						<div className="space-y-2">
							<p className="text-sm" aria-live="polite">
								{areas.length === 0 ? "Nothing is hidden yet." : areas.length === 1 ? "1 area hidden." : `${areas.length} areas hidden.`}
							</p>
							<div className="flex flex-wrap gap-2">
								<Button type="button" variant="outline" disabled={!photo} onClick={addInMiddle}>
									<Plus aria-hidden="true" className="h-4 w-4" />
									Add an area
								</Button>
								<Button
									type="button"
									variant="outline"
									disabled={areas.length === 0}
									onClick={() => removeArea(activeId ?? areas[areas.length - 1].id)}
								>
									<Trash2 aria-hidden="true" className="h-4 w-4" />
									{activeId ? "Remove this area" : "Remove the last area"}
								</Button>
							</div>
						</div>
					)}
					<div className={cn("space-y-4", DS.panel.divider)}>
						{mode === "redact" && <SelectField label="Cover with" value={method} options={REDACT_METHODS} onChange={(next) => setMethod(next)} />}
						{method === "solid" ? (
							<ToolField label="Color" type="color" value={color} onChange={(event) => setColor(event.target.value)} />
						) : (
							<RangeField label={method === "blur" ? "Blur strength" : "Square size"} value={block} min={2} max={200} unit=" px" onChange={setBlock} />
						)}
						{method !== "solid" && (mode === "redact" || scope === "areas") && (
							<p className="text-sm text-(--color-text-warning)">
								Pixelated or blurred text can sometimes be worked out from its pattern.{" "}
								{mode === "redact"
									? "Use Solid color for names, numbers and passwords."
									: "For names, numbers and passwords use a solid box instead: the Blur & Redact tool draws one."}
							</p>
						)}
						<SaveOptions file={photo?.file ?? null} choice={choice} quality={quality} onChoice={setChoice} onQuality={setQuality} />
					</div>
					<Button type="button" size="lg" className="w-full" disabled={!canSave || isSaving} onClick={() => void save()}>
						<Download aria-hidden="true" className="h-4 w-4" />
						{isSaving ? "Saving" : "Download picture"}
					</Button>
					{photo && !canSave && <p className="text-sm text-(--color-text-secondary)">Cover at least one area first.</p>}
					<p role="status" className="break-words text-sm text-(--color-text-secondary) empty:hidden">
						{status}
					</p>
				</ToolPanel>
			</ToolGridSide>
		</ToolGrid>
	);
}

export const ImageRedactTool = () => <ImageHideTool mode="redact" />;
export const ImagePixelateTool = () => <ImageHideTool mode="pixelate" />;

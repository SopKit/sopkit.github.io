"use client";

import { Download, FlipHorizontal, FlipVertical, Plus, Redo2, RotateCcw, RotateCw, Trash2, Undo2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DS, ToolDropzone, ToolGrid, ToolGridMain, ToolGridSide, ToolModeTabs, ToolPanel } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import {
	type Box,
	cleanSize,
	largestBox,
	mirror,
	mirrorBox,
	type Orientation,
	parseRatio,
	type Size,
	snapBox,
	turnBox,
	turnBy,
	turnedSize,
	UPRIGHT,
	wholeBox,
} from "@/lib/image/crop-box";
import { type Adjustments, isNeutral, NEUTRAL } from "@/lib/image/photo-adjust";
import { saveBlob } from "@/lib/image/print-render";
import { errorMessage, releaseDrawable } from "@/lib/image/resize-canvas";
import { drawText, textBox, type TextItem } from "@/lib/image/text-draw";
import { cn } from "@/lib/utils";
import { AdjustControls } from "./editing/AdjustControls";
import { ErrorText, NumberField, PhotoOpener, RangeField, SaveOptions, SelectField } from "./editing/controls";
import { adjustFull, adjustPreview, drawOriented, orientedSize } from "./editing/draw";
import { PictureStage, previewScale, type StageBox } from "./editing/PictureStage";
import { chosenFormat, editedName, encodePicture, formatBytes, makeCanvas, type Photo, type SaveChoice, sizeText } from "./editing/photo-io";
import { newText, TextControls } from "./editing/TextControls";
import { useHistory } from "./editing/use-history";
import { readPhoto, usePhoto } from "./editing/use-photo";
import { textLabel } from "./AddTextTool";

interface PlacedPicture {
	id: string;
	photo: Photo;
	/** Width in percent of the cropped photo. */
	share: number;
	opacity: number;
	/** Middle, in pixels of the cropped photo. */
	x: number;
	y: number;
}

/** Everything the visitor has done. The photo itself is never changed until it is saved. */
interface Edit {
	orientation: Orientation;
	/** The part that is kept, in pixels of the turned photo. */
	crop: Box;
	shape: string;
	adjustments: Adjustments;
	texts: TextItem[];
	pictures: PlacedPicture[];
}

const SHAPES = [
	["free", "Free"],
	["1:1", "1:1 square"],
	["4:5", "4:5 portrait"],
	["2:3", "2:3 portrait"],
	["9:16", "9:16 story"],
	["4:3", "4:3 landscape"],
	["3:2", "3:2 landscape"],
	["16:9", "16:9 landscape"],
] as const;

const TABS = [
	{ value: "crop", label: "Crop" },
	{ value: "adjust", label: "Adjust" },
	{ value: "text", label: "Text" },
	{ value: "picture", label: "Picture" },
];

const EMPTY: Edit = {
	orientation: UPRIGHT,
	crop: { x: 0, y: 0, width: 1, height: 1 },
	shape: "free",
	adjustments: NEUTRAL,
	texts: [],
	pictures: [],
};

const pictureBox = (item: PlacedPicture, frame: Size): Box => {
	const width = (frame.width * item.share) / 100;
	const height = (width * item.photo.height) / item.photo.width;
	return { x: Math.round(item.x - width / 2), y: Math.round(item.y - height / 2), width, height };
};

/** Pictures first and text on top, in pixels of the cropped photo. */
function drawItems(ctx: CanvasRenderingContext2D, edit: Edit) {
	for (const item of edit.pictures) {
		const box = pictureBox(item, edit.crop);
		ctx.save();
		ctx.globalAlpha = item.opacity / 100;
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(item.photo.image, item.x - box.width / 2, item.y - box.height / 2, box.width, box.height);
		ctx.restore();
	}
	for (const item of edit.texts) drawText(ctx, item);
}

/** The largest frame of the chosen shape that shows no empty corner. */
function freshCrop(photo: Size, orientation: Orientation, shape: string): Box {
	const full = orientedSize(photo, orientation);
	const clean = orientation.angle === 0 ? full : cleanSize(turnedSize(photo, orientation.turns * 90), orientation.angle);
	const area = { x: (full.width - clean.width) / 2, y: (full.height - clean.height) / 2, ...clean };
	const ratio = parseRatio(shape);
	return snapBox(ratio === null ? area : largestBox(area, ratio), full);
}

export default function PhotoEditorTool() {
	const { value: edit, canUndo, canRedo, change: record, restart, undo, redo } = useHistory<Edit>(EMPTY);
	const [tab, setTab] = useState("crop");
	const [activeId, setActiveId] = useState<string | null>(null);
	const [choice, setChoice] = useState<SaveChoice>("same");
	const [quality, setQuality] = useState(92);
	const [status, setStatus] = useState("");
	const [isSaving, setIsSaving] = useState(false);
	const nextId = useRef(1);
	const opened = useRef<Photo[]>([]);

	const { photo, isLoading, error, setError, open, remove } = usePhoto((next) => {
		restart({ ...EMPTY, crop: wholeBox(next) });
		setTab("crop");
		setActiveId(null);
		setStatus("");
	});
	useEffect(
		() => () => {
			for (const item of opened.current) releaseDrawable(item.image);
			opened.current = [];
		},
		[],
	);

	const change = (next: (current: Edit) => Edit, kind: string) => {
		record(next, kind);
		setStatus("");
	};

	const { orientation, crop, adjustments } = edit;
	const full: Size = photo ? orientedSize(photo, orientation) : { width: 1, height: 1 };
	const isCropping = tab === "crop";
	const view: Size = isCropping ? full : crop;

	// The photo without text, kept between redraws: colour maths on every step of a dragged text would be slow.
	const base = useMemo(() => {
		if (!photo) return null;
		const area = isCropping ? wholeBox(orientedSize(photo, orientation)) : crop;
		const scale = previewScale(area);
		const { canvas, ctx } = makeCanvas({ width: area.width * scale, height: area.height * scale });
		ctx.translate(-area.x * scale, -area.y * scale);
		drawOriented(ctx, photo, orientation, scale);
		adjustPreview(canvas, adjustments, area);
		return canvas;
	}, [photo, isCropping, orientation, crop, adjustments]);

	const paint = useCallback(
		(ctx: CanvasRenderingContext2D, scale: number) => {
			if (!base) return;
			ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
			ctx.drawImage(base, 0, 0, ctx.canvas.width, ctx.canvas.height);
			ctx.save();
			ctx.scale(scale, scale);
			if (isCropping) ctx.translate(edit.crop.x, edit.crop.y);
			drawItems(ctx, edit);
			ctx.restore();
		},
		[base, edit, isCropping],
	);

	const measuring = useMemo(() => (typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d")), []);
	const textBoxes: StageBox[] = measuring
		? edit.texts.map((item, index) => ({ id: item.id, box: textBox(measuring, item), label: `Text "${textLabel(item, index)}"`, fixedSize: true }))
		: [];
	const pictureBoxes: StageBox[] = edit.pictures.map((item) => ({ id: item.id, box: pictureBox(item, crop), label: `Picture ${item.photo.file.name}`, fixedSize: true }));
	const boxes: StageBox[] =
		tab === "crop" ? [{ id: "crop", box: crop, label: "Crop frame" }] : tab === "text" ? textBoxes : tab === "picture" ? pictureBoxes : [];

	const ratio = parseRatio(edit.shape);
	const activeText = edit.texts.find((item) => item.id === activeId) ?? edit.texts[edit.texts.length - 1];
	const activePicture = edit.pictures.find((item) => item.id === activeId) ?? edit.pictures[edit.pictures.length - 1];

	/** Text and pictures keep their place on the photo when the frame around them moves. */
	const withCrop = (current: Edit, next: Box): Edit => {
		const [dx, dy] = [current.crop.x - next.x, current.crop.y - next.y];
		const shift = <T extends { x: number; y: number }>(item: T): T => ({ ...item, x: item.x + dx, y: item.y + dy });
		return { ...current, crop: next, texts: current.texts.map(shift), pictures: current.pictures.map((item) => ({ ...shift(item), share: (item.share * current.crop.width) / next.width })) };
	};
	const setCrop = (next: Box) => change((current) => withCrop(current, snapBox(next, full)), "crop");

	const turn = (quarters: 1 | -1) => {
		if (!photo) return;
		const nextOrientation = turnBy(orientation, quarters);
		let box = crop;
		let bounds = full;
		for (let i = 0; i < (quarters === 1 ? 1 : 3); i++) {
			box = turnBox(box, bounds);
			bounds = { width: bounds.height, height: bounds.width };
		}
		change((current) => withCrop({ ...current, orientation: nextOrientation }, ratio === null ? snapBox(box, bounds) : freshCrop(photo, nextOrientation, edit.shape)), "turn");
	};
	const flip = (axis: "x" | "y") =>
		change((current) => withCrop({ ...current, orientation: mirror(current.orientation, axis) }, snapBox(mirrorBox(current.crop, full, axis), full)), `flip-${axis}`);
	const straighten = (angle: number) => {
		if (!photo) return;
		const next = { ...orientation, angle };
		change((current) => withCrop({ ...current, orientation: next }, freshCrop(photo, next, current.shape)), "angle");
	};

	const updateText = (id: string, changes: Partial<TextItem>) =>
		change((current) => ({ ...current, texts: current.texts.map((item) => (item.id === id ? { ...item, ...changes } : item)) }), `${id}-${Object.keys(changes).join()}`);
	const updatePicture = (id: string, changes: Partial<PlacedPicture>) =>
		change((current) => ({ ...current, pictures: current.pictures.map((item) => (item.id === id ? { ...item, ...changes } : item)) }), `${id}-${Object.keys(changes).join()}`);
	const drop = (id: string) => {
		change((current) => ({ ...current, texts: current.texts.filter((item) => item.id !== id), pictures: current.pictures.filter((item) => item.id !== id) }), `drop-${id}`);
		setActiveId(null);
	};
	const addText = () => {
		const item = newText(`text-${nextId.current++}`, crop, "Your text here", 0.8 - (edit.texts.length % 4) * 0.18);
		change((current) => ({ ...current, texts: [...current.texts, item] }), `add-${item.id}`);
		setActiveId(item.id);
	};
	const addPicture = async (files: File[]) => {
		const file = files[0];
		if (!file) return;
		setError("");
		try {
			const placed = await readPhoto(file);
			opened.current.push(placed);
			const id = `picture-${nextId.current++}`;
			change((current) => ({ ...current, pictures: [...current.pictures, { id, photo: placed, share: 25, opacity: 100, x: current.crop.width / 2, y: current.crop.height / 2 }] }), `add-${id}`);
			setActiveId(id);
		} catch (reason) {
			setError(errorMessage(reason));
		}
	};

	const save = async () => {
		if (!photo) return;
		setIsSaving(true);
		setError("");
		setStatus("");
		trackToolAction("photo-editor", "start");
		try {
			const { canvas, ctx } = makeCanvas(crop);
			ctx.translate(-crop.x, -crop.y);
			drawOriented(ctx, photo, orientation);
			ctx.resetTransform();
			const result = await adjustFull(canvas, adjustments);
			const target = result.getContext("2d");
			if (!target) throw new Error("This browser could not read the picture back. Try a smaller one.");
			drawItems(target, edit);
			const saved = await encodePicture(result, editedName(photo.file, "edited"), chosenFormat(choice, photo.file), quality);
			saveBlob(saved.blob, saved.name);
			setStatus(`Saved ${saved.name}: ${sizeText(result)}, ${formatBytes(saved.blob.size)}.`);
			trackToolAction("photo-editor", "download");
		} catch (reason) {
			setError(errorMessage(reason));
			trackToolAction("photo-editor", "error");
		} finally {
			setIsSaving(false);
		}
	};

	const help = {
		crop: "Drag the frame to move it and the white squares to resize it. On a keyboard: arrow keys move, Shift with an arrow key resizes.",
		adjust: "The colors and sharpness you set here are applied to every pixel of the full photo when you save.",
		text: "Drag a text to its place, or Tab to it and use the arrow keys. Delete removes it.",
		picture: "Drag the added picture to its place, or Tab to it and use the arrow keys. Delete removes it.",
	}[tab as "crop" | "adjust" | "text" | "picture"];

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<PhotoOpener photo={photo} isLoading={isLoading} title="Choose a photo to edit" onFiles={open} onRemove={remove} />
					{photo && (
						<>
							<PictureStage
								size={view}
								paint={paint}
								boxes={boxes}
								activeId={activeId}
								ratio={isCropping ? ratio : null}
								shadeOutside={isCropping}
								label="Photo"
								help={help}
								onActivate={setActiveId}
								onChange={(id, box) => {
									if (id === "crop") setCrop(box);
									else {
										const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
										if (tab === "text") updateText(id, middle);
										else updatePicture(id, middle);
									}
								}}
								onRemove={isCropping ? undefined : drop}
							/>
							<div className="flex flex-wrap items-center justify-center gap-2">
								<Button type="button" variant="outline" disabled={!canUndo} onClick={() => { undo(); setStatus(""); }}>
									<Undo2 aria-hidden="true" className="h-4 w-4" />
									Undo
								</Button>
								<Button type="button" variant="outline" disabled={!canRedo} onClick={() => { redo(); setStatus(""); }}>
									<Redo2 aria-hidden="true" className="h-4 w-4" />
									Redo
								</Button>
							</div>
						</>
					)}
					<ErrorText>{error}</ErrorText>
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<ToolModeTabs ariaLabel="Editing step" tabs={TABS} value={tab} onChange={setTab} />
					<div className="space-y-4">
						{tab === "crop" && (
							<>
								<SelectField
									label="Shape"
									value={edit.shape}
									options={SHAPES}
									disabled={!photo}
									onChange={(shape) => {
										if (photo) change((current) => (shape === "free" ? { ...current, shape } : withCrop({ ...current, shape }, freshCrop(photo, current.orientation, shape))), "shape");
									}}
								/>
								<div className="grid grid-cols-2 gap-3">
									<NumberField label="Width (px)" value={crop.width} min={1} max={full.width} disabled={!photo} onChange={(width) => setCrop({ ...crop, width, height: ratio === null ? crop.height : width / ratio })} />
									<NumberField label="Height (px)" value={crop.height} min={1} max={full.height} disabled={!photo} onChange={(height) => setCrop({ ...crop, height, width: ratio === null ? crop.width : height * ratio })} />
								</div>
								<div className="flex flex-wrap gap-2">
									<Button type="button" variant="outline" disabled={!photo} onClick={() => turn(-1)}>
										<RotateCcw aria-hidden="true" className="h-4 w-4" />
										Turn left
									</Button>
									<Button type="button" variant="outline" disabled={!photo} onClick={() => turn(1)}>
										<RotateCw aria-hidden="true" className="h-4 w-4" />
										Turn right
									</Button>
									<Button type="button" variant="outline" disabled={!photo} onClick={() => flip("x")}>
										<FlipHorizontal aria-hidden="true" className="h-4 w-4" />
										Flip left-right
									</Button>
									<Button type="button" variant="outline" disabled={!photo} onClick={() => flip("y")}>
										<FlipVertical aria-hidden="true" className="h-4 w-4" />
										Flip top-bottom
									</Button>
								</div>
								<RangeField label="Straighten" value={orientation.angle} min={-45} max={45} step={0.5} unit="°" disabled={!photo} onChange={straighten} />
							</>
						)}
						{tab === "adjust" && (
							<>
								<AdjustControls
									value={adjustments}
									disabled={!photo}
									onChange={(key, value) => change((current) => ({ ...current, adjustments: { ...current.adjustments, [key]: value } }), key)}
								/>
								<Button type="button" variant="outline" disabled={isNeutral(adjustments)} onClick={() => change((current) => ({ ...current, adjustments: NEUTRAL }), "neutral")}>
									Reset colors
								</Button>
							</>
						)}
						{tab === "text" && (
							<>
								{edit.texts.length > 1 && (
									<SelectField label="Text to change" value={activeText?.id ?? ""} options={edit.texts.map((item, index) => [item.id, textLabel(item, index)] as const)} onChange={setActiveId} />
								)}
								{activeText && <TextControls key={activeText.id} item={activeText} onChange={(changes) => updateText(activeText.id, changes)} />}
								<div className="flex flex-wrap gap-2">
									<Button type="button" variant={edit.texts.length === 0 ? "default" : "outline"} disabled={!photo} onClick={addText}>
										<Plus aria-hidden="true" className="h-4 w-4" />
										Add text
									</Button>
									{activeText && (
										<Button type="button" variant="outline" onClick={() => drop(activeText.id)}>
											<Trash2 aria-hidden="true" className="h-4 w-4" />
											Remove
										</Button>
									)}
								</div>
							</>
						)}
						{tab === "picture" && (
							<>
								{edit.pictures.length > 1 && (
									<SelectField label="Picture to change" value={activePicture?.id ?? ""} options={edit.pictures.map((item, index) => [item.id, `${index + 1}. ${item.photo.file.name}`] as const)} onChange={setActiveId} />
								)}
								{activePicture && (
									<>
										<RangeField label="Size, share of the photo's width" value={Math.round(activePicture.share)} min={2} max={100} unit="%" onChange={(share) => updatePicture(activePicture.id, { share })} />
										<RangeField label="Opacity" value={activePicture.opacity} min={5} max={100} unit="%" onChange={(opacity) => updatePicture(activePicture.id, { opacity })} />
										<Button type="button" variant="outline" onClick={() => drop(activePicture.id)}>
											<Trash2 aria-hidden="true" className="h-4 w-4" />
											Remove
										</Button>
									</>
								)}
								<ToolDropzone
									title={edit.pictures.length === 0 ? "Add a logo or second picture" : "Add another picture"}
									subtitle="A PNG with a transparent background blends in best"
									accept="image/*,.heic,.heif"
									enablePaste={false}
									disabled={!photo}
									className="p-5 md:p-5"
									onFiles={(files) => void addPicture(files)}
								/>
							</>
						)}
					</div>
					<div className={cn("space-y-4", DS.panel.divider)}>
						<SaveOptions file={photo?.file ?? null} choice={choice} quality={quality} onChoice={setChoice} onQuality={setQuality} />
						<Button type="button" size="lg" className="w-full" disabled={!photo || isSaving} onClick={() => void save()}>
							<Download aria-hidden="true" className="h-4 w-4" />
							{isSaving ? "Saving" : "Download photo"}
						</Button>
						{photo && <p className="text-sm text-(--color-text-secondary)">The saved photo will be {sizeText(crop)}.</p>}
						<p role="status" className="break-words text-sm text-(--color-text-secondary) empty:hidden">
							{status}
						</p>
					</div>
				</ToolPanel>
			</ToolGridSide>
		</ToolGrid>
	);
}

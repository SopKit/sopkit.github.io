"use client";

import { Download, Plus, Trash2, Type } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { DS, ToolGrid, ToolGridMain, ToolGridSide, ToolPanel, ToolSectionTitle } from "@/components/tools/shared/design-system";
import { Button } from "@/components/ui/button";
import { trackToolAction } from "@/lib/analytics";
import type { Size } from "@/lib/image/crop-box";
import { saveBlob } from "@/lib/image/print-render";
import { errorMessage } from "@/lib/image/resize-canvas";
import { drawText, textBox, type TextItem } from "@/lib/image/text-draw";
import { cn } from "@/lib/utils";
import { ErrorText, PhotoOpener, SaveOptions, SelectField } from "./editing/controls";
import { PictureStage, type StageBox } from "./editing/PictureStage";
import { chosenFormat, editedName, encodePicture, formatBytes, makeCanvas, type SaveChoice, sizeText } from "./editing/photo-io";
import { newText, TextControls } from "./editing/TextControls";
import { usePhoto } from "./editing/use-photo";

export const textLabel = (item: TextItem, index: number): string => item.text.trim().split("\n")[0].slice(0, 40) || `Text ${index + 1}`;

export default function AddTextTool() {
	const [items, setItems] = useState<TextItem[]>([]);
	const [activeId, setActiveId] = useState<string | null>(null);
	const [choice, setChoice] = useState<SaveChoice>("same");
	const [quality, setQuality] = useState(92);
	const [status, setStatus] = useState("");
	const [isSaving, setIsSaving] = useState(false);
	const nextId = useRef(1);

	const { photo, isLoading, error, setError, open, remove } = usePhoto((next) => {
		const first = newText(`text-${nextId.current++}`, next, "Your text here", 0.8);
		setItems([first]);
		setActiveId(first.id);
		setStatus("");
	});
	const size: Size = photo ?? { width: 1, height: 1 };
	const active = items.find((item) => item.id === activeId) ?? items[items.length - 1];

	const paint = useCallback(
		(ctx: CanvasRenderingContext2D, scale: number) => {
			if (!photo) return;
			ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
			ctx.save();
			ctx.scale(scale, scale);
			ctx.drawImage(photo.image, 0, 0, photo.width, photo.height);
			for (const item of items) drawText(ctx, item);
			ctx.restore();
		},
		[photo, items],
	);

	// Text is measured on a context of its own; nothing is drawn there.
	const measuring = useMemo(() => (typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d")), []);
	const boxes: StageBox[] = measuring
		? items.map((item, index) => ({ id: item.id, box: textBox(measuring, item), label: `Text "${textLabel(item, index)}"`, fixedSize: true }))
		: [];
	const activeBox = boxes.find((entry) => entry.id === active?.id)?.box;
	const isTooWide = photo !== null && activeBox !== undefined && activeBox.width > photo.width;

	const update = (id: string, changes: Partial<TextItem>) => {
		setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
		setStatus("");
	};
	const add = () => {
		const item = newText(`text-${nextId.current++}`, size, "New text", 0.2 + ((items.length - 1) % 4) * 0.15);
		setItems((current) => [...current, { ...item, ...(active ? { font: active.font, size: active.size, color: active.color, backing: active.backing, backingColor: active.backingColor } : {}) }]);
		setActiveId(item.id);
		setStatus("");
	};
	const drop = (id: string) => {
		setItems((current) => current.filter((item) => item.id !== id));
		setActiveId(null);
		setStatus("");
	};

	const hasText = items.some((item) => item.text.trim());

	const save = async () => {
		if (!photo) return;
		setIsSaving(true);
		setError("");
		setStatus("");
		trackToolAction("add-text-to-image", "start");
		try {
			const { canvas, ctx } = makeCanvas(photo);
			ctx.drawImage(photo.image, 0, 0, photo.width, photo.height);
			for (const item of items) drawText(ctx, item);
			const saved = await encodePicture(canvas, editedName(photo.file, "text"), chosenFormat(choice, photo.file), quality);
			saveBlob(saved.blob, saved.name);
			setStatus(`Saved ${saved.name}: ${sizeText(canvas)}, ${formatBytes(saved.blob.size)}.`);
			trackToolAction("add-text-to-image", "download");
		} catch (reason) {
			setError(errorMessage(reason));
			trackToolAction("add-text-to-image", "error");
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<ToolGrid>
			<ToolGridMain>
				<ToolPanel>
					<PhotoOpener photo={photo} isLoading={isLoading} title="Choose a photo to write on" onFiles={open} onRemove={remove} />
					{photo && (
						<PictureStage
							size={size}
							paint={paint}
							boxes={boxes}
							activeId={active?.id}
							label="Photo with text"
							help="Drag the text to its place. On a keyboard: Tab to the text, then use the arrow keys; Delete removes it."
							onActivate={setActiveId}
							onChange={(id, box) => update(id, { x: box.x + Math.round(box.width / 2), y: box.y + Math.round(box.height / 2) })}
							onRemove={drop}
						/>
					)}
					<ErrorText>{error}</ErrorText>
				</ToolPanel>
			</ToolGridMain>
			<ToolGridSide>
				<ToolPanel>
					<ToolSectionTitle icon={<Type aria-hidden="true" className="h-4 w-4" />} title="Text" />
					{!photo && <p className="text-sm text-(--color-text-secondary)">Open a photo, and a first text appears on it. Type over it here.</p>}
					{photo && items.length > 1 && (
						<SelectField
							label="Text to change"
							value={active?.id ?? ""}
							options={items.map((item, index) => [item.id, textLabel(item, index)] as const)}
							onChange={setActiveId}
						/>
					)}
					{photo && active && <TextControls key={active.id} item={active} onChange={(changes) => update(active.id, changes)} />}
					{isTooWide && (
						<p className="text-sm text-(--color-text-warning)">This text is wider than the photo. Make it smaller or press Enter to break the line.</p>
					)}
					{photo && (
						<div className="flex flex-wrap gap-2">
							<Button type="button" variant="outline" onClick={add}>
								<Plus aria-hidden="true" className="h-4 w-4" />
								Add another text
							</Button>
							{active && (
								<Button type="button" variant="outline" onClick={() => drop(active.id)}>
									<Trash2 aria-hidden="true" className="h-4 w-4" />
									Remove
								</Button>
							)}
						</div>
					)}
					<div className={cn("space-y-4", DS.panel.divider)}>
						<SaveOptions file={photo?.file ?? null} choice={choice} quality={quality} onChoice={setChoice} onQuality={setQuality} />
					</div>
					<Button type="button" size="lg" className="w-full" disabled={!photo || !hasText || isSaving} onClick={() => void save()}>
						<Download aria-hidden="true" className="h-4 w-4" />
						{isSaving ? "Saving" : "Download photo"}
					</Button>
					{photo && !hasText && <p className="text-sm text-(--color-text-secondary)">There is no text on the photo yet.</p>}
					<p role="status" className="break-words text-sm text-(--color-text-secondary) empty:hidden">
						{status}
					</p>
				</ToolPanel>
			</ToolGridSide>
		</ToolGrid>
	);
}

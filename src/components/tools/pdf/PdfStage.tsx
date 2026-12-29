"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToolPreviewFrame } from "@/components/tools/shared/design-system";
import { cn } from "@/lib/utils";
import { drawPage, type PdfView } from "./usePdfView";

/** A rectangle on the page as the reader sees it, in points from the top left corner. */
export interface StageBox {
	x: number;
	y: number;
	width: number;
	height: number;
}

interface PdfStageProps {
	view: PdfView;
	page: number;
	onPage: (page: number) => void;
	boxes: StageBox[];
	onBoxes: (boxes: StageBox[]) => void;
	/** Dragging on the page adds a box. Off: a click moves the only box there. */
	draw: boolean;
	/** With `draw`, a new box replaces the old one. */
	single?: boolean;
	/** Height divided by width that resizing keeps. */
	ratio?: number;
	boxName: string;
	boxClass?: string;
	renderBox?: (box: StageBox) => ReactNode;
	onSize?: (size: { width: number; height: number }) => void;
	/** Drawn over the page, below the boxes, in percent coordinates. */
	children?: (size: { width: number; height: number }) => ReactNode;
}

type Drag = { index: number; kind: "move" | "size" | "new"; startX: number; startY: number; box: StageBox };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Shows a page and lets the visitor mark or place rectangles on it by mouse, finger or keyboard. */
export default function PdfStage({ view, page, onPage, boxes, onBoxes, draw, single, ratio, boxName, boxClass, renderBox, onSize, children }: PdfStageProps) {
	const holder = useRef<HTMLDivElement>(null);
	const surface = useRef<HTMLDivElement>(null);
	const drag = useRef<Drag | null>(null);
	const [size, setSize] = useState<{ width: number; height: number } | null>(null);
	const [draft, setDraft] = useState<StageBox[] | null>(null);
	const [failed, setFailed] = useState(false);
	const shown = draft ?? boxes;
	const report = useRef(onSize);
	report.current = onSize;

	useEffect(() => {
		let cancelled = false;
		setFailed(false);
		(async () => {
			try {
				const sheet = await view.getPage(page);
				const { width, height } = sheet.getViewport({ scale: 1 });
				const canvas = await drawPage(view, page - 1, 1300, 1700);
				if (cancelled || !holder.current) return;
				canvas.className = "block h-auto w-full bg-white";
				canvas.setAttribute("role", "img");
				canvas.setAttribute("aria-label", `Page ${page}`);
				holder.current.replaceChildren(canvas);
				setSize({ width, height });
				report.current?.({ width, height });
			} catch {
				if (!cancelled) setFailed(true);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [view, page]);

	const pointOf = (event: React.PointerEvent) => {
		const area = (surface.current as HTMLDivElement).getBoundingClientRect();
		const { width, height } = size as { width: number; height: number };
		return { x: clamp(((event.clientX - area.left) / area.width) * width, 0, width), y: clamp(((event.clientY - area.top) / area.height) * height, 0, height) };
	};
	const fit = (box: StageBox): StageBox => {
		const { width, height } = size as { width: number; height: number };
		const w = clamp(box.width, 4, width);
		const h = clamp(ratio ? w * ratio : box.height, 4, height);
		return { width: ratio ? Math.min(w, h / ratio) : w, height: h, x: clamp(box.x, 0, width - w), y: clamp(box.y, 0, height - h) };
	};
	const replace = (index: number, box: StageBox) => shown.map((old, i) => (i === index ? box : old));

	const begin = (event: React.PointerEvent, index: number, kind: Drag["kind"]) => {
		if (!size || event.button !== 0) return;
		event.preventDefault();
		event.stopPropagation();
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		if (kind !== "new") (event.currentTarget as HTMLElement).closest<HTMLElement>("[data-box]")?.focus({ preventScroll: true });
		const { x, y } = pointOf(event);
		if (kind === "new" && !draw) {
			const box = boxes[0];
			if (box) onBoxes([fit({ ...box, x: x - box.width / 2, y: y - box.height / 2 })]);
			return;
		}
		drag.current = { index: kind === "new" ? (single ? 0 : boxes.length) : index, kind, startX: x, startY: y, box: kind === "new" ? { x, y, width: 0, height: 0 } : boxes[index] };
	};
	const move = (event: React.PointerEvent) => {
		const live = drag.current;
		if (!live || !size) return;
		const { x, y } = pointOf(event);
		if (live.kind === "new") {
			const box = { x: Math.min(x, live.startX), y: Math.min(y, live.startY), width: Math.abs(x - live.startX), height: Math.abs(y - live.startY) };
			setDraft(single ? [box] : [...boxes, box]);
			return;
		}
		const [dx, dy] = [x - live.startX, y - live.startY];
		const next = live.kind === "move" ? { ...live.box, x: live.box.x + dx, y: live.box.y + dy } : { ...live.box, width: Math.min(live.box.width + dx, size.width - live.box.x), height: Math.min(live.box.height + dy, size.height - live.box.y) };
		setDraft(replace(live.index, fit(next)));
	};
	const end = (event: React.PointerEvent) => {
		const live = drag.current;
		drag.current = null;
		if (!live) return;
		setDraft(null);
		if (event.type === "pointercancel" || !draft) return;
		const last = draft[live.index];
		// A tap is not an area.
		if (live.kind === "new" && (last.width < 4 || last.height < 4)) return;
		onBoxes(draft);
	};
	const onKey = (event: React.KeyboardEvent, index: number) => {
		if (event.target !== event.currentTarget) return;
		if ((event.key === "Delete" || event.key === "Backspace") && draw) {
			event.preventDefault();
			onBoxes(boxes.filter((_, i) => i !== index));
			return;
		}
		const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
		if (!step) return;
		event.preventDefault();
		const far = event.ctrlKey || event.metaKey ? 1 : 6;
		const box = boxes[index];
		onBoxes(replace(index, fit(event.shiftKey ? { ...box, width: box.width + step[0] * far, height: box.height + step[1] * far } : { ...box, x: box.x + step[0] * far, y: box.y + step[1] * far })));
	};
	const percent = (box: StageBox) => size && { left: `${(box.x / size.width) * 100}%`, top: `${(box.y / size.height) * 100}%`, width: `${(box.width / size.width) * 100}%`, height: `${(box.height / size.height) * 100}%` };

	return (
		<div className="space-y-3">
			<ToolPreviewFrame className="bg-(--color-background-muted) p-2 sm:p-3">
				<div className="mx-auto" style={{ maxWidth: size ? `min(100%, calc(75vh * ${size.width / size.height}))` : undefined }}>
					{/* biome-ignore lint/a11y/noStaticElementInteractions: every box can also be added and moved with the keyboard */}
					<div
						ref={surface}
						className={cn("relative select-none shadow-(--shadow-low)", draw ? "cursor-crosshair touch-none" : "cursor-pointer")}
						onPointerDown={(event) => begin(event, 0, "new")}
						onPointerMove={move}
						onPointerUp={end}
						onPointerCancel={end}
					>
						<div ref={holder} className="min-h-40" />
						{size && children?.(size)}
						{size &&
							shown.map((box, index) => (
								<div
									// biome-ignore lint/suspicious/noArrayIndexKey: boxes are only known by their place in the list
									key={index}
									data-box
									// biome-ignore lint/a11y/noNoninteractiveTabindex: moved with the arrow keys
									tabIndex={0}
									role="group"
									aria-label={`${boxName}${shown.length > 1 ? ` ${index + 1}` : ""}. Arrow keys move it, Shift and arrow keys change its size.`}
									onKeyDown={(event) => onKey(event, index)}
									onPointerDown={(event) => begin(event, index, "move")}
									onPointerMove={move}
									onPointerUp={end}
									onPointerCancel={end}
									style={percent(box) ?? undefined}
									className={cn("absolute cursor-move touch-none outline-2 outline-(--color-accent) focus-visible:outline-4", boxClass)}
								>
									{renderBox?.(box)}
									{draw && (
										<button
											type="button"
											aria-label={`Remove ${boxName.toLowerCase()}${shown.length > 1 ? ` ${index + 1}` : ""}`}
											onPointerDown={(event) => event.stopPropagation()}
											onClick={() => onBoxes(boxes.filter((_, i) => i !== index))}
											className="absolute -right-3 -top-3 flex h-6 w-6 cursor-pointer items-center justify-center rounded-(--radius-full) border border-(--color-border) bg-(--color-background-card) text-(--color-text-primary) shadow-(--shadow-low)"
										>
											<X className="h-3.5 w-3.5" aria-hidden="true" />
										</button>
									)}
									<span
										aria-hidden="true"
										onPointerDown={(event) => begin(event, index, "size")}
										onPointerMove={move}
										onPointerUp={end}
										onPointerCancel={end}
										className="absolute -bottom-2 -right-2 h-5 w-5 cursor-nwse-resize touch-none rounded-(--radius-full) border-2 border-(--color-background-card) bg-(--color-accent)"
									/>
								</div>
							))}
					</div>
				</div>
				{failed && <p className="p-3 text-sm text-(--color-text-secondary)">This page could not be drawn.</p>}
			</ToolPreviewFrame>
			{view.numPages > 1 && (
				<div className="flex items-center justify-center gap-3 text-sm">
					<Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
						<ChevronLeft className="h-4 w-4" aria-hidden="true" />
					</Button>
					<span aria-live="polite">
						Page {page} of {view.numPages}
					</span>
					<Button type="button" variant="outline" size="sm" disabled={page >= view.numPages} onClick={() => onPage(page + 1)} aria-label="Next page">
						<ChevronRight className="h-4 w-4" aria-hidden="true" />
					</Button>
				</div>
			)}
		</div>
	);
}
